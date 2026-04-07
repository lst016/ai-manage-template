package com.aimanage.controller;

import com.aimanage.entity.Webhook;
import com.aimanage.entity.WebhookLog;
import com.aimanage.service.WebhookService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/webhook")
public class WebhookController {
    
    @Autowired
    private WebhookService webhookService;
    
    @GetMapping("/list")
    public List<Webhook> list() {
        return webhookService.listWebhooks();
    }
    
    @GetMapping("/{id}")
    public Webhook getById(@PathVariable Long id) {
        return webhookService.getById(id)
                .orElseThrow(() -> new RuntimeException("Webhook not found: " + id));
    }
    
    @PostMapping("/create")
    public Webhook create(@RequestBody Webhook webhook) {
        return webhookService.create(webhook);
    }
    
    @PutMapping("/{id}")
    public Webhook update(@PathVariable Long id, @RequestBody Webhook webhook) {
        return webhookService.update(id, webhook);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        webhookService.delete(id);
        return Map.of("success", true);
    }
    
    @PostMapping("/{id}/test")
    public Map<String, Object> test(@PathVariable Long id) {
        return webhookService.test(id);
    }
    
    @GetMapping("/{id}/logs")
    public List<WebhookLog> logs(@PathVariable Long id) {
        return webhookService.getLogsTop50(id);
    }
}
