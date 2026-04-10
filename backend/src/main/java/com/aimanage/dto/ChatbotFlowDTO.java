package com.aimanage.dto;

import java.util.List;
import java.util.Map;

public class ChatbotFlowDTO {
    private Long id;
    private String name;
    private String description;
    private String flowKey;
    private String status;
    private Integer version;
    private Map<String, Object> variables;
    private Map<String, Object> settings;
    private Integer executionCount;
    private Integer avgDurationMs;
    private Double successRate;
    private Boolean isActive;
    private List<ChatbotNodeDTO> nodes;
    private List<ChatbotEdgeDTO> edges;
    private Long userId;
    
    public static class ChatbotNodeDTO {
        private Long id;
        private String nodeKey;
        private String nodeType;
        private Integer positionX;
        private Integer positionY;
        private Map<String, Object> config;
        private Map<String, Object> outputMapping;
        private String description;
        private Integer timeoutMs;
        private Integer retryCount;
        private Boolean isEnabled;
        
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getNodeKey() { return nodeKey; }
        public void setNodeKey(String nodeKey) { this.nodeKey = nodeKey; }
        public String getNodeType() { return nodeType; }
        public void setNodeType(String nodeType) { this.nodeType = nodeType; }
        public Integer getPositionX() { return positionX; }
        public void setPositionX(Integer positionX) { this.positionX = positionX; }
        public Integer getPositionY() { return positionY; }
        public void setPositionY(Integer positionY) { this.positionY = positionY; }
        public Map<String, Object> getConfig() { return config; }
        public void setConfig(Map<String, Object> config) { this.config = config; }
        public Map<String, Object> getOutputMapping() { return outputMapping; }
        public void setOutputMapping(Map<String, Object> outputMapping) { this.outputMapping = outputMapping; }
        public String getDescription() { return description; }
        public void setDescription(String description) { this.description = description; }
        public Integer getTimeoutMs() { return timeoutMs; }
        public void setTimeoutMs(Integer timeoutMs) { this.timeoutMs = timeoutMs; }
        public Integer getRetryCount() { return retryCount; }
        public void setRetryCount(Integer retryCount) { this.retryCount = retryCount; }
        public Boolean getIsEnabled() { return isEnabled; }
        public void setIsEnabled(Boolean isEnabled) { this.isEnabled = isEnabled; }
    }
    
    public static class ChatbotEdgeDTO {
        private Long id;
        private Long sourceNodeId;
        private Long targetNodeId;
        private String edgeType;
        private String conditionExpr;
        private Boolean isEnabled;
        
        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getSourceNodeId() { return sourceNodeId; }
        public void setSourceNodeId(Long sourceNodeId) { this.sourceNodeId = sourceNodeId; }
        public Long getTargetNodeId() { return targetNodeId; }
        public void setTargetNodeId(Long targetNodeId) { this.targetNodeId = targetNodeId; }
        public String getEdgeType() { return edgeType; }
        public void setEdgeType(String edgeType) { this.edgeType = edgeType; }
        public String getConditionExpr() { return conditionExpr; }
        public void setConditionExpr(String conditionExpr) { this.conditionExpr = conditionExpr; }
        public Boolean getIsEnabled() { return isEnabled; }
        public void setIsEnabled(Boolean isEnabled) { this.isEnabled = isEnabled; }
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getFlowKey() { return flowKey; }
    public void setFlowKey(String flowKey) { this.flowKey = flowKey; }
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    public Integer getVersion() { return version; }
    public void setVersion(Integer version) { this.version = version; }
    public Map<String, Object> getVariables() { return variables; }
    public void setVariables(Map<String, Object> variables) { this.variables = variables; }
    public Map<String, Object> getSettings() { return settings; }
    public void setSettings(Map<String, Object> settings) { this.settings = settings; }
    public Integer getExecutionCount() { return executionCount; }
    public void setExecutionCount(Integer executionCount) { this.executionCount = executionCount; }
    public Integer getAvgDurationMs() { return avgDurationMs; }
    public void setAvgDurationMs(Integer avgDurationMs) { this.avgDurationMs = avgDurationMs; }
    public Double getSuccessRate() { return successRate; }
    public void setSuccessRate(Double successRate) { this.successRate = successRate; }
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public List<ChatbotNodeDTO> getNodes() { return nodes; }
    public void setNodes(List<ChatbotNodeDTO> nodes) { this.nodes = nodes; }
    public List<ChatbotEdgeDTO> getEdges() { return edges; }
    public void setEdges(List<ChatbotEdgeDTO> edges) { this.edges = edges; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
}
