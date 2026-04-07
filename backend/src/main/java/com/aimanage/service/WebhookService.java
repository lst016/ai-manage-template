package com.aimanage.service;

import com.aimanage.entity.Webhook;
import com.aimanage.entity.WebhookLog;
import com.aimanage.repository.WebhookRepository;
import com.aimanage.repository.WebhookLogRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.time.LocalDateTime;
import java.util.Base64;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class WebhookService {
    
    private static final Logger log = LoggerFactory.getLogger(WebhookService.class);
    
    @Autowired
    private WebhookRepository webhookRepository;
    
    @Autowired
    private WebhookLogRepository webhookLogRepository;
    
    private final RestTemplate restTemplate = new RestTemplate();
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public Page<Webhook> list(int page, int size) {
        return webhookRepository.findAll(PageRequest.of(page, size));
    }
    
    public List<Webhook> listWebhooks() {
        return webhookRepository.findAll();
    }
    
    public Optional<Webhook> getById(Long id) {
        return webhookRepository.findById(id);
    }
    
    @Transactional
    public Webhook create(Webhook webhook) {
        webhook.setCreatedAt(LocalDateTime.now());
        webhook.setUpdatedAt(LocalDateTime.now());
        return webhookRepository.save(webhook);
    }
    
    @Transactional
    public Webhook update(Long id, Webhook webhook) {
        Webhook existing = webhookRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Webhook not found: " + id));
        existing.setName(webhook.getName());
        existing.setUrl(webhook.getUrl());
        existing.setSecret(webhook.getSecret());
        existing.setEventType(webhook.getEventType());
        existing.setTableName(webhook.getTableName());
        existing.setIsEnabled(webhook.getIsEnabled());
        existing.setHeaders(webhook.getHeaders());
        existing.setBodyTemplate(webhook.getBodyTemplate());
        existing.setRetryCount(webhook.getRetryCount());
        existing.setHttpMethod(webhook.getHttpMethod());
        existing.setUpdatedAt(LocalDateTime.now());
        return webhookRepository.save(existing);
    }
    
    @Transactional
    public void delete(Long id) {
        webhookRepository.deleteById(id);
    }
    
    public Map<String, Object> test(Long webhookId) {
        Webhook webhook = webhookRepository.findById(webhookId)
                .orElseThrow(() -> new RuntimeException("Webhook not found: " + webhookId));
        
        Map<String, Object> payload = Map.of(
                "event", "test",
                "timestamp", LocalDateTime.now().toString(),
                "message", "Test webhook trigger"
        );
        
        return triggerInternal(webhook, "test", payload, 0);
    }
    
    @Async
    public void triggerWebhooks(String eventType, String tableName, Object payload) {
        log.info("Triggering webhooks for eventType={}, tableName={}", eventType, tableName);
        
        List<Webhook> webhooks = webhookRepository.findByIsEnabledTrue();
        
        for (Webhook webhook : webhooks) {
            boolean matchesEventType = webhook.getEventType() != null && 
                    (webhook.getEventType().equals(eventType) || webhook.getEventType().contains(eventType));
            boolean matchesTableName = webhook.getTableName() == null || 
                    webhook.getTableName().isEmpty() || 
                    webhook.getTableName().equals(tableName);
            
            if (matchesEventType && matchesTableName) {
                log.info("Executing webhook id={}, name={}", webhook.getId(), webhook.getName());
                triggerInternal(webhook, eventType, payload, 0);
            }
        }
    }
    
    private Map<String, Object> triggerInternal(Webhook webhook, String eventType, Object payload, int retryAttempt) {
        int maxRetries = webhook.getRetryCount() != null ? webhook.getRetryCount() : 3;
        Exception lastException = null;
        long startTime = System.currentTimeMillis();
        
        while (retryAttempt < maxRetries) {
            long attemptStartTime = System.currentTimeMillis();
            try {
                HttpHeaders headers = new HttpHeaders();
                headers.setContentType(MediaType.APPLICATION_JSON);
                
                if (webhook.getHeaders() != null && !webhook.getHeaders().isEmpty()) {
                    try {
                        @SuppressWarnings("unchecked")
                        Map<String, String> customHeaders = objectMapper.readValue(webhook.getHeaders(), Map.class);
                        customHeaders.forEach(headers::set);
                    } catch (Exception e) {
                        log.warn("Failed to parse custom headers for webhook {}: {}", webhook.getId(), e.getMessage());
                    }
                }
                
                String payloadStr = objectMapper.writeValueAsString(payload);
                
                if (webhook.getSecret() != null && !webhook.getSecret().isEmpty()) {
                    String signature = generateHmacSha256(payloadStr, webhook.getSecret());
                    headers.set("X-Webhook-Signature", "sha256=" + signature);
                }
                
                HttpEntity<String> entity = new HttpEntity<>(payloadStr, headers);
                ResponseEntity<String> response = restTemplate.postForEntity(webhook.getUrl(), entity, String.class);
                
                long duration = System.currentTimeMillis() - attemptStartTime;
                
                WebhookLog webhookLog = new WebhookLog();
                webhookLog.setWebhookId(webhook.getId());
                webhookLog.setEventType(eventType);
                webhookLog.setRequestBody(payloadStr);
                webhookLog.setResponseStatus(response.getStatusCode().value());
                webhookLog.setResponseBody(response.getBody());
                webhookLog.setDuration(duration);
                webhookLog.setStatus("SUCCESS");
                webhookLog.setRetryAttempt(retryAttempt);
                webhookLog.setCreatedAt(LocalDateTime.now());
                webhookLogRepository.save(webhookLog);
                
                log.info("Webhook {} executed successfully, status={}, duration={}ms", 
                        webhook.getId(), response.getStatusCode().value(), duration);
                
                return Map.of(
                        "success", true,
                        "statusCode", response.getStatusCode().value(),
                        "attempt", retryAttempt + 1,
                        "response", response.getBody(),
                        "duration", duration
                );
            } catch (Exception e) {
                lastException = e;
                long duration = System.currentTimeMillis() - attemptStartTime;
                
                WebhookLog webhookLog = new WebhookLog();
                webhookLog.setWebhookId(webhook.getId());
                webhookLog.setEventType(eventType);
                try {
                    webhookLog.setRequestBody(objectMapper.writeValueAsString(payload));
                } catch (Exception ex) {
                    webhookLog.setRequestBody(payload.toString());
                }
                webhookLog.setDuration(duration);
                webhookLog.setStatus("FAILED");
                webhookLog.setError(e.getMessage());
                webhookLog.setRetryAttempt(retryAttempt);
                webhookLog.setCreatedAt(LocalDateTime.now());
                webhookLogRepository.save(webhookLog);
                
                log.warn("Webhook {} attempt {} failed: {}", webhook.getId(), retryAttempt + 1, e.getMessage());
                
                retryAttempt++;
                if (retryAttempt < maxRetries) {
                    try {
                        long sleepTime = (long) Math.pow(2, retryAttempt - 1) * 1000;
                        Thread.sleep(sleepTime);
                    } catch (InterruptedException ie) {
                        Thread.currentThread().interrupt();
                        break;
                    }
                }
            }
        }
        
        log.error("Webhook {} failed after {} attempts, last error: {}", 
                webhook.getId(), maxRetries, lastException != null ? lastException.getMessage() : "Unknown");
        
        return Map.of(
                "success", false,
                "attempt", retryAttempt,
                "error", lastException != null ? lastException.getMessage() : "Unknown error"
        );
    }
    
    private String generateHmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hmacBytes = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            return Base64.getEncoder().encodeToString(hmacBytes);
        } catch (NoSuchAlgorithmException | InvalidKeyException e) {
            log.error("Failed to generate HMAC-SHA256 signature: {}", e.getMessage());
            return "";
        }
    }
    
    public List<Webhook> getActiveWebhooks() {
        return webhookRepository.findByIsEnabledTrue();
    }
    
    public Page<WebhookLog> getLogs(Long webhookId, int page, int size) {
        return webhookLogRepository.findByWebhookIdOrderByCreatedAtDesc(webhookId, PageRequest.of(page, size));
    }
    
    public List<WebhookLog> getLogsTop50(Long webhookId) {
        return webhookLogRepository.findTop50ByWebhookIdOrderByCreatedAtDesc(webhookId);
    }
}
