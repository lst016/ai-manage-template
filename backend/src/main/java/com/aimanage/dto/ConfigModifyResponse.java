package com.aimanage.dto;

import java.util.List;
import java.util.Map;

/**
 * 配置修改响应
 */
public class ConfigModifyResponse {
    
    private String message;                              // 修改说明
    private List<ConfigModification> modifications;       // 修改指令列表
    private Map<String, Object> newConfig;              // 新配置（JSON 结构）
    
    public ConfigModifyResponse() {}
    
    public static Builder builder() {
        return new Builder();
    }
    
    public static class Builder {
        private final ConfigModifyResponse resp = new ConfigModifyResponse();
        
        public Builder message(String message) { resp.message = message; return this; }
        public Builder modifications(List<ConfigModification> modifications) { resp.modifications = modifications; return this; }
        public Builder newConfig(Map<String, Object> newConfig) { resp.newConfig = newConfig; return this; }
        
        public ConfigModifyResponse build() {
            return resp;
        }
    }
    
    // Getters and Setters
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    
    public List<ConfigModification> getModifications() { return modifications; }
    public void setModifications(List<ConfigModification> modifications) { this.modifications = modifications; }
    
    public Map<String, Object> getNewConfig() { return newConfig; }
    public void setNewConfig(Map<String, Object> newConfig) { this.newConfig = newConfig; }
}
