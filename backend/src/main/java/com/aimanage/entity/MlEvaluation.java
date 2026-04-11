package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_ml_evaluation")
public class MlEvaluation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "job_id")
    private Long jobId;

    @Column(name = "model_id")
    private Long modelId;

    @Column(name = "accuracy")
    private Double accuracy;

    @Column(name = "precision_val")
    private Double precision;

    @Column(name = "recall")
    private Double recall;

    @Column(name = "f1")
    private Double f1;

    @Column(name = "auc")
    private Double auc;

    @Column(name = "rmse")
    private Double rmse;

    @Column(name = "confusion_matrix", columnDefinition = "TEXT")
    private String confusionMatrix;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getJobId() { return jobId; }
    public void setJobId(Long jobId) { this.jobId = jobId; }
    public Long getModelId() { return modelId; }
    public void setModelId(Long modelId) { this.modelId = modelId; }
    public Double getAccuracy() { return accuracy; }
    public void setAccuracy(Double accuracy) { this.accuracy = accuracy; }
    public Double getPrecision() { return precision; }
    public void setPrecision(Double precision) { this.precision = precision; }
    public Double getRecall() { return recall; }
    public void setRecall(Double recall) { this.recall = recall; }
    public Double getF1() { return f1; }
    public void setF1(Double f1) { this.f1 = f1; }
    public Double getAuc() { return auc; }
    public void setAuc(Double auc) { this.auc = auc; }
    public Double getRmse() { return rmse; }
    public void setRmse(Double rmse) { this.rmse = rmse; }
    public String getConfusionMatrix() { return confusionMatrix; }
    public void setConfusionMatrix(String confusionMatrix) { this.confusionMatrix = confusionMatrix; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
