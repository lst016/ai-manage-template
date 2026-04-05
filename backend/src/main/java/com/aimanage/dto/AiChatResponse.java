package com.aimanage.dto;

import java.util.Map;

/**
 * AI 通用对话响应
 */
public class AiChatResponse {
    private String message;
    private Map<String, Object> configChange;
    private String intent; // 'config_modify' | 'chat'

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Map<String, Object> getConfigChange() { return configChange; }
    public void setConfigChange(Map<String, Object> configChange) { this.configChange = configChange; }
    public String getIntent() { return intent; }
    public void setIntent(String intent) { this.intent = intent; }

    public static Builder builder() {
        return new Builder();
    }

    public static class Builder {
        private String message;
        private Map<String, Object> configChange;
        private String intent;

        public Builder message(String message) { this.message = message; return this; }
        public Builder configChange(Map<String, Object> configChange) { this.configChange = configChange; return this; }
        public Builder intent(String intent) { this.intent = intent; return this; }
        public AiChatResponse build() {
            AiChatResponse response = new AiChatResponse();
            response.message = this.message;
            response.configChange = this.configChange;
            response.intent = this.intent;
            return response;
        }
    }
}
