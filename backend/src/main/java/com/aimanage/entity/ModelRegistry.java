package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_model_registry")
public class ModelRegistry {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String modelKey;
    private String modelName;
    private String provider;
    private String endpoint;
    private String apiKeyEncrypted;
    private String description;
    private Integer contextWindow;
    private String capabilities; // JSON
    private BigDecimal costPer1kInput;
    private BigDecimal costPer1kOutput;
    private Integer avgLatencyMs;
    private BigDecimal accuracyScore;
    private Boolean isActive;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getModelKey() { return modelKey; }
    public String getModelName() { return modelName; }
    public String getProvider() { return provider; }
    public String getEndpoint() { return endpoint; }
    public String getApiKeyEncrypted() { return apiKeyEncrypted; }
    public String getDescription() { return description; }
    public Integer getContextWindow() { return contextWindow; }
    public String getCapabilities() { return capabilities; }
    public BigDecimal getCostPer1kInput() { return costPer1kInput; }
    public BigDecimal getCostPer1kOutput() { return costPer1kOutput; }
    public Integer getAvgLatencyMs() { return avgLatencyMs; }
    public BigDecimal getAccuracyScore() { return accuracyScore; }
    public Boolean getIsActive() { return isActive; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setModelKey(String modelKey) { this.modelKey = modelKey; }
    public void setModelName(String modelName) { this.modelName = modelName; }
    public void setProvider(String provider) { this.provider = provider; }
    public void setEndpoint(String endpoint) { this.endpoint = endpoint; }
    public void setApiKeyEncrypted(String apiKeyEncrypted) { this.apiKeyEncrypted = apiKeyEncrypted; }
    public void setDescription(String description) { this.description = description; }
    public void setContextWindow(Integer contextWindow) { this.contextWindow = contextWindow; }
    public void setCapabilities(String capabilities) { this.capabilities = capabilities; }
    public void setCostPer1kInput(BigDecimal costPer1kInput) { this.costPer1kInput = costPer1kInput; }
    public void setCostPer1kOutput(BigDecimal costPer1kOutput) { this.costPer1kOutput = costPer1kOutput; }
    public void setAvgLatencyMs(Integer avgLatencyMs) { this.avgLatencyMs = avgLatencyMs; }
    public void setAccuracyScore(BigDecimal accuracyScore) { this.accuracyScore = accuracyScore; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
