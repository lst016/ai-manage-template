package com.aimanage.service;

import com.aimanage.dto.AiChatResponse;
import com.aimanage.dto.DynamicQueryRequest;
import com.aimanage.dto.NaturalQueryResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import org.springframework.web.client.RestClientException;
import java.util.*;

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
    
    // ============ 通用对话接口方法 ============
    
    /**
     * 解析用户意图
     * @return 'config_modify' | 'chat'
     */
    public String parseIntent(String message) {
        String prompt = String.format("""
            用户消息: %s
            
            判断用户意图：
            - 如果用户想要修改页面配置（搜索栏、表格列、功能开关等），返回 'config_modify'
            - 如果用户只是在问问题或普通对话，返回 'chat'
            
            只返回一个词：config_modify 或 chat
            """, message);
        
        try {
            String response = callNewApi(prompt);
            JsonNode root = objectMapper.readTree(response);
            String content = root.path("choices").get(0).path("message").path("content").asText().trim().toLowerCase();
            
            if (content.contains("config_modify")) {
                return "config_modify";
            }
            return "chat";
        } catch (Exception e) {
            return "chat"; // 默认按普通对话处理
        }
    }
    
    /**
     * 通用对话
     */
    public String chat(String message, String context) {
        String prompt;
        if ("configuration".equals(context)) {
            prompt = String.format("""
                你是一个智能助手，帮助用户管理页面配置。
                当前用户正在配置一个数据表格页面，可以配置搜索栏、表格列、功能开关等。
                
                用户消息: %s
                
                请用友好的方式回答用户的问题。如果用户询问如何配置，可以给出建议。
                """, message);
        } else {
            prompt = String.format("""
                你是一个友好的 AI 助手。
                
                用户消息: %s
                
                请回答用户的问题。
                """, message);
        }
        
        try {
            String response = callNewApi(prompt);
            JsonNode root = objectMapper.readTree(response);
            return root.path("choices").get(0).path("message").path("content").asText();
        } catch (Exception e) {
            return "抱歉，我现在无法回答这个问题。";
        }
    }
    
    /**
     * 生成配置变更
     */
    public AiChatResponse generateConfigChange(String message, Map<String, Object> pageConfig) {
        String prompt = String.format("""
            当前页面配置: %s
            
            用户想要修改配置: %s
            
            请分析用户的意图，生成配置变更。
            返回格式 (JSON)，不要其他内容:
            {
              "message": "解释你做了什么修改",
              "configChange": {
                "searchColumns": ["字段1", "字段2"],
                "searchLayout": "inline|horizontal|grid",
                "tableColumns": ["字段1", "字段2"],
                "features": {
                  "create": true|false,
                  "update": true|false,
                  "delete": true|false
                }
              }
            }
            """, pageConfig != null ? objectMapper.writeValueAsString(pageConfig) : "{}", message);
        
        try {
            String response = callNewApi(prompt);
            JsonNode root = objectMapper.readTree(response);
            String content = root.path("choices").get(0).path("message").path("content").asText();
            
            // 提取 JSON
            String jsonStr = extractJson(content);
            JsonNode data = objectMapper.readTree(jsonStr);
            
            AiChatResponse aiResponse = new AiChatResponse();
            aiResponse.setMessage(data.path("message").asText("已修改配置"));
            aiResponse.setIntent("config_modify");
            
            if (data.has("configChange")) {
                JsonNode configChangeNode = data.path("configChange");
                Map<String, Object> configChange = objectMapper.convertValue(configChangeNode, Map.class);
                aiResponse.setConfigChange(configChange);
            }
            
            return aiResponse;
        } catch (Exception e) {
            AiChatResponse errorResponse = new AiChatResponse();
            errorResponse.setMessage("抱歉，无法处理配置修改请求。" + e.getMessage());
            errorResponse.setIntent("chat");
            return errorResponse;
        }
    }
}