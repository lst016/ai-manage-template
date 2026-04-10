package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 预测模型实体
 */
@Entity
@Table(name = "sys_prediction_model")
public class PredictionModel {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "model_type", length = 50)
    private String modelType;
    
    @Column(name = "model_name", length = 100)
    private String modelName;
    
    @Column(name = "description", length = 500)
    private String description;
    
    @Column(name = "version", length = 20)
    private String version;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "status", length = 20)
    private ModelStatus status;
    
    @Column(name = "config", columnDefinition = "JSON")
    private String config;
    
    @Column(name = "accuracy")
    private Double accuracy;
    
    @Column(name = "trained_at")
    private LocalDateTime trainedAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getModelType() { return modelType; }
    public void setModelType(String modelType) { this.modelType = modelType; }
    public String getModelName() { return modelName; }
    public void setModelName(String modelName) { this.modelName = modelName; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getVersion() { return version; }
    public void setVersion(String version) { this.version = version; }
    public ModelStatus getStatus() { return status; }
    public void setStatus(ModelStatus status) { this.status = status; }
    public String getConfig() { return config; }
    public void setConfig(String config) { this.config = config; }
    public Double getAccuracy() { return accuracy; }
    public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }
    public LocalDateTime getTrainedAt() { return trainedAt; }
    public void setTrainedAt(LocalDateTime trainedAt) { this.trainedAt = trainedAt; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    
    public enum ModelStatus {
        TRAINING, READY, DEPLOYED, DEPRECATED
    }
}
