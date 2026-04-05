package com.aimanage.config;

import lombok.Data;
import java.util.List;
import java.util.Map;

@Data
public class AiPromptTemplate {
    private String id;              // 模板 ID
    private String name;            // 模板名称
    private String category;        // 分类：通用/电商/CRM/用户管理/订单管理
    private String description;     // 描述
    
    // 系统提示词
    private String systemPrompt;
    
    // 用户提示词模板
    private Map<String, String> userTemplates;
    
    // 示例
    private List<Example> examples;
    
    @Data
    public static class Example {
        private String input;
        private String expectedOutput;
    }
}
