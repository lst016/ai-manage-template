package com.aimanage.dto;

import java.util.Map;

/**
 * AI 通用对话请求
 */
public class AiChatRequest {
    private String message;
    private Map<String, Object> pageConfig;
    private String context; // 'configuration' | 'action'

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public Map<String, Object> getPageConfig() { return pageConfig; }
    public void setPageConfig(Map<String, Object> pageConfig) { this.pageConfig = pageConfig; }
    public String getContext() { return context; }
    public void setContext(String context) { this.context = context; }
}
