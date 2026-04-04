package com.aimanage.service;

import com.aimanage.dto.DynamicQueryRequest;
import com.aimanage.dto.NaturalQueryResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import org.springframework.web.client.RestClientException;
import java.util.*;
import java.util.regex.*;

@Service
public class AiChatService {
    
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;
    private static final String NEW_API_URL = "http://localhost:5337/v1/chat/completions";
    private static final String API_KEY = "sk-3eQOilDNxUQs5oZ14hGOZa9914OeXBPYhvr70gQrfXjhrtv0";
    
    public AiChatService() {
        this.restTemplate = new RestTemplate();
        this.objectMapper = new ObjectMapper();
    }
    
    public NaturalQueryResponse naturalQuery(String message, String tableName) {
        String prompt = buildPrompt(message, tableName);
        String response = callNewApi(prompt);
        return parseAiResponse(response);
    }
    
    private String buildPrompt(String message, String tableName) {
        return String.format("""
            你是一个 SQL 查询助手。用户想要查询 %s 表的数据。
            用户输入: %s
            
            请将用户输入转换为结构化的查询条件。
            返回格式 (JSON)，不要其他内容:
            {
              "conditions": [{"field": "字段名", "operator": "操作符(eq/lt/gt/like)", "value": "值"}],
              "orders": [{"field": "字段名", "sort": "ASC或DESC"}],
              "explanation": "一句话解释用户想查询什么"
            }
            """, tableName, message);
    }
    
    private String callNewApi(String prompt) {
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);
        headers.set("Authorization", "Bearer " + API_KEY);
        
        Map<String, Object> body = new HashMap<>();
        body.put("model", "MiniMax-M2.7-highspeed");
        body.put("messages", List.of(Map.of("role", "user", "content", prompt)));
        
        HttpEntity<Map<String, Object>> entity = new HttpEntity<>(body, headers);
        
        try {
            ResponseEntity<String> response = restTemplate.exchange(
                NEW_API_URL, HttpMethod.POST, entity, String.class);
            return response.getBody();
        } catch (RestClientException e) {
            throw new RuntimeException("调用 AI 服务失败: " + e.getMessage(), e);
        }
    }
    
    /**
     * 从文本中提取 JSON 对象
     */
    private String extractJson(String content) {
        // 尝试从 markdown 代码块中提取
        if (content.contains("```")) {
            int start = content.indexOf("```json") >= 0 ? content.indexOf("```json") + 7 : content.indexOf("```") + 3;
            int end = content.lastIndexOf("```");
            if (end > start) {
                return content.substring(start, end).trim();
            }
        }
        
        // 尝试查找 JSON 对象 {...}
        int braceStart = content.indexOf('{');
        int braceEnd = content.lastIndexOf('}');
        if (braceStart >= 0 && braceEnd > braceStart) {
            String jsonCandidate = content.substring(braceStart, braceEnd + 1);
            // 验证是否是有效 JSON（简单检查）
            if (jsonCandidate.contains("\"conditions\"") || jsonCandidate.contains("conditions")) {
                return jsonCandidate;
            }
        }
        
        // 如果都失败，返回原文本
        return content;
    }
    
    private NaturalQueryResponse parseAiResponse(String response) {
        NaturalQueryResponse result = new NaturalQueryResponse();
        try {
            // 解析 new-api 返回的 JSON
            JsonNode root = objectMapper.readTree(response);
            String content = root.path("choices").get(0).path("message").path("content").asText();
            
            // 提取 JSON 部分
            String jsonStr = extractJson(content);
            
            JsonNode data = objectMapper.readTree(jsonStr);
            
            // 解析 conditions
            List<DynamicQueryRequest.SearchCondition> conditions = new ArrayList<>();
            for (JsonNode cond : data.path("conditions")) {
                DynamicQueryRequest.SearchCondition c = new DynamicQueryRequest.SearchCondition();
                c.setField(cond.path("field").asText());
                c.setOperator(cond.path("operator").asText());
                c.setValue(cond.path("value").asText());
                conditions.add(c);
            }
            result.setConditions(conditions);
            
            // 解析 orders
            List<DynamicQueryRequest.OrderCondition> orders = new ArrayList<>();
            for (JsonNode ord : data.path("orders")) {
                DynamicQueryRequest.OrderCondition o = new DynamicQueryRequest.OrderCondition();
                o.setField(ord.path("field").asText());
                o.setSort(ord.path("sort").asText());
                orders.add(o);
            }
            result.setOrders(orders);
            
            // 解析 explanation
            result.setExplanation(data.path("explanation").asText());
            
        } catch (Exception e) {
            throw new RuntimeException("解析 AI 响应失败: " + e.getMessage(), e);
        }
        return result;
    }
    
    public String analyzeData(String data, String question) {
        String prompt = String.format("""
            数据: %s
            
            问题: %s
            
            请分析上述数据，回答问题。只返回分析结果，不要其他内容。
            """, data, question);
        
        String response = callNewApi(prompt);
        try {
            JsonNode root = objectMapper.readTree(response);
            String content = root.path("choices").get(0).path("message").path("content").asText();
            return content;
        } catch (Exception e) {
            throw new RuntimeException("解析 AI 响应失败: " + e.getMessage(), e);
        }
    }
}