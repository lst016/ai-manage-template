package com.aimanage.util;

import org.springframework.stereotype.Component;
import java.util.HashMap;
import java.util.Map;

@Component
public class IndexTemplateUtil {
    
    public String generateMapping(String tableName) {
        // Mock: 生成简单的 index mapping
        Map<String, Object> mapping = new HashMap<>();
        mapping.put("tableName", tableName);
        mapping.put("mappings", buildProperties(tableName));
        return mapping.toString();
    }
    
    private Map<String, Object> buildProperties(String tableName) {
        Map<String, Object> properties = new HashMap<>();
        Map<String, String> fieldType = new HashMap<>();
        fieldType.put("type", "keyword");
        properties.put("id", fieldType);
        properties.put("data", Map.of("type", "text", "analyzer", "standard"));
        properties.put("created_at", Map.of("type", "date"));
        return properties;
    }
    
    public String generateIndexSettings() {
        Map<String, Object> settings = new HashMap<>();
        settings.put("number_of_shards", 1);
        settings.put("number_of_replicas", 1);
        return settings.toString();
    }
}
