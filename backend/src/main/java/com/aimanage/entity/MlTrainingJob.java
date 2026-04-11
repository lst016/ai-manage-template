package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 机器学习训练任务实体
 * 用于管理AutoML训练任务的创建、状态跟踪和指标记录
 */
@Entity
@Table(name = "ml_training_job")
public class MlTrainingJob {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    /** 任务名称 */
    @Column(length = 200)
    private String name;

    /** 模型类型（如 classification, regression, detection 等） */
    @Column(name = "model_type", length = 50)
    private String modelType;

    /** 数据集标识或路径 */
    @Column(columnDefinition = "TEXT")
    private String dataset;

    /** 任务状态：PENDING-待执行, RUNNING-训练中, COMPLETED-已完成, FAILED-失败 */
    @Enumerated(EnumType.STRING)
    @Column(length = 20)
    private TrainingStatus status = TrainingStatus.PENDING;

    /** 训练指标（JSON格式存储：loss, accuracy, epoch 等） */
    @Column(columnDefinition = "TEXT")
    private String metrics;

    /** 任务创建时间 */
    @Column(name = "created_at")
    private LocalDateTime createdAt;

    /** 最后更新时间 */
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    /** 训练进度（0-100） */
    @Column
    private Integer progress = 0;

    /** 错误信息（当status为FAILED时记录） */
    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    /** 算法名称 */
    @Column(length = 100)
    private String algorithm;

    /** 关联的模型版本ID */
    @Column(name = "model_version_id")
    private Long modelVersionId;

    /**
     * 训练任务状态枚举
     */
    public enum TrainingStatus {
        PENDING,    // 待执行
        RUNNING,   // 训练中
        COMPLETED, // 已完成
        FAILED     // 失败
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getModelType() { return modelType; }
    public void setModelType(String modelType) { this.modelType = modelType; }

    public String getDataset() { return dataset; }
    public void setDataset(String dataset) { this.dataset = dataset; }

    public TrainingStatus getStatus() { return status; }
    public void setStatus(TrainingStatus status) { this.status = status; }

    public String getMetrics() { return metrics; }
    public void setMetrics(String metrics) { this.metrics = metrics; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }

    public Integer getProgress() { return progress; }
    public void setProgress(Integer progress) { this.progress = progress; }

    public String getErrorMessage() { return errorMessage; }
    public void setErrorMessage(String errorMessage) { this.errorMessage = errorMessage; }

    public String getAlgorithm() { return algorithm; }
    public void setAlgorithm(String algorithm) { this.algorithm = algorithm; }

    public Long getModelVersionId() { return modelVersionId; }
    public void setModelVersionId(Long modelVersionId) { this.modelVersionId = modelVersionId; }
}
