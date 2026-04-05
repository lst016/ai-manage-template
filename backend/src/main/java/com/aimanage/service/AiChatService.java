package com.aimanage.service;

import com.aimanage.dto.AiChatResponse;
import com.aimanage.dto.DynamicQueryRequest;
import com.aimanage.dto.GeneratedConfigDTO;
import com.aimanage.dto.NaturalQueryResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;
import org.springframework.web.client.RestClientException;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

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
        try {
            String pageConfigJson = pageConfig != null ? objectMapper.writeValueAsString(pageConfig) : "{}";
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
                """, pageConfigJson, message);
            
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
    
    // ============ 自然语言生成页面配置 ============
    
    /**
     * 自然语言生成页面配置
     */
    public GeneratedConfigDTO generateConfigFromNaturalLanguage(String description, String datasourceKey) {
        // 1. 解析字段列表
        List<FieldInfo> fields = parseFieldList(description);
        
        // 2. 为每个字段推断类型
        List<GeneratedConfigDTO.ColumnConfigDTO> columns = fields.stream()
            .map(this::inferColumnConfig)
            .collect(Collectors.toList());
        
        // 3. 生成搜索配置
        List<GeneratedConfigDTO.SearchColumnConfig> searchColumns = columns.stream()
            .filter(c -> isSearchableType(c.getType()))
            .map(c -> GeneratedConfigDTO.SearchColumnConfig.builder()
                .field(c.getField())
                .title(c.getTitle())
                .type(c.getType())
                .operator("LIKE")
                .build())
            .collect(Collectors.toList());
        
        // 4. 构建完整配置
        return GeneratedConfigDTO.builder()
            .pageKey(generatePageKey(description))
            .pageName(extractPageName(description))
            .datasourceKey(datasourceKey)
            .tableName(inferTableName(description))
            .tableColumns(columns)
            .searchColumns(searchColumns)
            .features(GeneratedConfigDTO.FeatureConfig.builder()
                .create(true)
                .update(true)
                .delete(true)
                .export(true)
                .build())
            .build();
    }
    
    /**
     * 字段信息内部类
     */
    private static class FieldInfo {
        private String field;
        private String title;
        
        public FieldInfo(String field, String title) {
            this.field = field;
            this.title = title;
        }
        
        public String getField() { return field; }
        public String getTitle() { return title; }
        
        public static FieldInfoBuilder builder() {
            return new FieldInfoBuilder();
        }
        
        private static class FieldInfoBuilder {
            private String field;
            private String title;
            
            public FieldInfoBuilder field(String field) { this.field = field; return this; }
            public FieldInfoBuilder title(String title) { this.title = title; return this; }
            
            public FieldInfo build() {
                return new FieldInfo(field, title);
            }
        }
    }
    
    /**
     * 解析字段列表
     */
    private List<FieldInfo> parseFieldList(String description) {
        List<FieldInfo> fields = new ArrayList<>();
        
        // 预定义字段映射（关键词匹配）
        String[] keywords = {"订单号", "客户名称", "订单金额", "订单状态", "下单时间", "创建时间", "更新时间", 
                             "商品名称", "商品价格", "数量", "备注", "手机号", "邮箱", "地址", "用户名称"};
        String[] fieldNames = {"order_no", "customer_name", "order_amount", "order_status", "order_time", 
                               "create_time", "update_time", "product_name", "product_price", "quantity", 
                               "remark", "phone", "email", "address", "user_name"};
        
        for (int i = 0; i < keywords.length; i++) {
            if (description.contains(keywords[i])) {
                fields.add(FieldInfo.builder()
                    .field(fieldNames[i])
                    .title(keywords[i])
                    .build());
            }
        }
        
        // 如果预定义字段没有匹配，尝试使用 AI 解析
        if (fields.isEmpty()) {
            fields = parseFieldsWithAI(description);
        }
        
        return fields;
    }
    
    /**
     * 使用 AI 解析字段列表
     */
    private List<FieldInfo> parseFieldsWithAI(String description) {
        String prompt = String.format("""
            用户需求: %s
            
            请从用户需求中提取所有字段信息。
            返回格式 (JSON 数组)，不要其他内容:
            [
              {"field": "字段英文名(下划线分隔)", "title": "字段中文名"}
            ]
            """, description);
        
        try {
            String response = callNewApi(prompt);
            JsonNode root = objectMapper.readTree(response);
            String content = root.path("choices").get(0).path("message").path("content").asText();
            String jsonStr = extractJson(content);
            
            // 解析 JSON 数组
            JsonNode arrayNode = objectMapper.readTree(jsonStr);
            List<FieldInfo> fields = new ArrayList<>();
            for (JsonNode node : arrayNode) {
                fields.add(FieldInfo.builder()
                    .field(node.path("field").asText())
                    .title(node.path("title").asText())
                    .build());
            }
            return fields;
        } catch (Exception e) {
            return new ArrayList<>();
        }
    }
    
    /**
     * 推断列配置
     */
    private GeneratedConfigDTO.ColumnConfigDTO inferColumnConfig(FieldInfo field) {
        String title = field.getTitle();
        String fieldName = field.getField().toLowerCase();
        
        GeneratedConfigDTO.ColumnConfigDTO.ColumnConfigDTOBuilder builder = GeneratedConfigDTO.ColumnConfigDTO.builder()
            .field(field.getField())
            .title(title)
            .sortable(true)
            .resizable(true);
        
        // 根据字段名/标题推断类型
        if (containsAny(fieldName, "amount", "price", "money", "金额", "价格", "总价", "total")) {
            builder.type("number").width(120).align("right");
        } else if (containsAny(fieldName, "status", "状态")) {
            builder.type("enum")
                .width(100)
                .enums(Arrays.asList(
                    GeneratedConfigDTO.EnumOption.builder().label("待支付").value(0).color("orange").build(),
                    GeneratedConfigDTO.EnumOption.builder().label("已支付").value(1).color("green").build(),
                    GeneratedConfigDTO.EnumOption.builder().label("已取消").value(-1).color("red").build(),
                    GeneratedConfigDTO.EnumOption.builder().label("已完成").value(2).color("blue").build()
                ));
        } else if (containsAny(fieldName, "time", "date", "时间", "日期")) {
            builder.type("date").width(160);
        } else if (containsAny(fieldName, "name", "名称", "姓名")) {
            builder.type("text").width(150);
        } else if (containsAny(fieldName, "id", "no", "编号", "号", "code")) {
            builder.type("text").width(120);
        } else if (containsAny(fieldName, "phone", "手机", "tel")) {
            builder.type("text").width(130);
        } else if (containsAny(fieldName, "email", "邮箱")) {
            builder.type("text").width(180);
        } else if (containsAny(fieldName, "address", "地址")) {
            builder.type("text").width(200);
        } else if (containsAny(fieldName, "remark", "备注", "description", "描述")) {
            builder.type("text").width(200);
        } else {
            builder.type("text").width(100);
        }
        
        // 必填推断
        if (containsAny(title, "*", "必填", "必填项", "不能为空")) {
            builder.required(true);
        }
        
        // 长度推断
        if (containsAny(fieldName, "name", "名称", "title", "标题")) {
            builder.maxLength(100);
        } else if (containsAny(fieldName, "no", "编号", "code", "编码")) {
            builder.maxLength(50);
        } else if (containsAny(fieldName, "phone", "手机")) {
            builder.maxLength(20);
        } else if (containsAny(fieldName, "email")) {
            builder.maxLength(100);
        }
        
        return builder.build();
    }
    
    /**
     * 判断是否为可搜索类型
     */
    private boolean isSearchableType(String type) {
        return Arrays.asList("text", "number", "enum", "date").contains(type);
    }
    
    /**
     * 生成页面 Key
     */
    private String generatePageKey(String description) {
        // 提取关键词作为 pageKey
        String pageName = extractPageName(description);
        // 转换为拼音或英文
        return pageName.replaceAll("[^\\u4e00-\\u9fa5]", "")
                .replace("管理", "")
                .replace("页面", "")
                .replace("列表", "");
    }
    
    /**
     * 提取页面名称
     */
    private String extractPageName(String description) {
        // 尝试匹配 "XX管理"、"XX列表"、"XX页面" 等模式
        Pattern pattern = Pattern.compile("[\\u4e00-\\u9fa5]+(?:管理|列表|页面|维护)");
        Matcher matcher = pattern.matcher(description);
        if (matcher.find()) {
            return matcher.group();
        }
        
        // 默认返回第一个连续中文字符串
        pattern = Pattern.compile("[\\u4e00-\\u9fa5]+");
        matcher = pattern.matcher(description);
        if (matcher.find()) {
            return matcher.group() + "管理";
        }
        
        return "新建页面";
    }
    
    /**
     * 推断表名
     */
    private String inferTableName(String description) {
        // 提取可能的表名
        String pageName = extractPageName(description).replace("管理", "").replace("页面", "").replace("列表", "");
        // 转换为下划线分隔
        String tableName = pageName.replaceAll("([A-Z])([\\u4e00-\\u9fa5])", "$1_$2")
                .replaceAll("([\\u4e00-\\u9fa5])([A-Z])", "$1_$2")
                .replaceAll("([\\u4e00-\\u9fa5])", "")
                .replaceAll("_", "_")
                .toLowerCase();
        
        // 移除多余的下划线
        tableName = tableName.replaceAll("^_|_$", "").replaceAll("__+", "_");
        
        return tableName.isEmpty() ? "new_table" : tableName;
    }
    
    /**
     * 字符串包含任意关键词
     */
    private boolean containsAny(String str, String... keywords) {
        for (String keyword : keywords) {
            if (str.contains(keyword)) return true;
        }
        return false;
    }
}