package com.aimanage.dto;

import java.util.Map;

public class ChatbotExecuteResponse {
    private String sessionKey;
    private String message;
    private String contentType;
    private Map<String, Object> metadata;
    private Map<String, Object> sessionContext;
    private Long currentNodeId;
    private String status;
    private Boolean isEnd;
    
    public String getSessionKey() { return sessionKey; }
    public void setSessionKey(String sessionKey) { this.sessionKey = sessionKey; }
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getContentType() { return contentType; }
    public void setContentType(String contentType) { this.contentType = contentType; }
    public Map<String, Object> getMetadata() { return metadata; }
    public void setMetadata(Map<String, Object> metadata) { this.metadata = metadata; }
    public Map<String, Object> getSessionContext() { return sessionContext; }
    public void setSessionContext(Map<String, Object> sessionContext) { this.sessionContext = sessionContext; }
    public Long getCurrentNodeId() { return currentNodeId; }
    public void setCurrentNodeId(Long currentNodeId) { this.currentNodeId = currentNodeId; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Boolean getIsEnd() { return isEnd; }
    public void setIsEnd(Boolean isEnd) { this.isEnd = isEnd; }
}
