package com.aimanage.entity;

import com.aimanage.entity.enums.MetricType;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 指标定义实体
 */
@Entity
@Table(name = "sys_metric_definition")
public class MetricDefinition {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "metric_name", nullable = false, length = 100)
    private String name;
    
    @Column(name = "metric_key", nullable = false, unique = true, length = 100)
    private String metricKey;
    
    @Column(name = "description", length = 500)
    private String description;
    
    @Column(name = "metric_type", nullable = false, length = 20)
    @Enumerated(EnumType.STRING)
    private MetricType metricType;
    
    @Column(name = "unit", length = 20)
    private String unit;
    
    @Column(name = "labels", columnDefinition = "JSON")
    private String labels;
    
    @Column(name = "min_value")
    private Double minValue;
    
    @Column(name = "max_value")
    private Double maxValue;
    
    @Column(name = "aggregation_method", length = 50)
    private String aggregation;
    
    @Column(name = "data_source", length = 100)
    private String dataSource;
    
    @Column(name = "query_template", columnDefinition = "TEXT")
    private String queryTemplate;
    
    @Column(name = "collection_interval")
    private Integer collectionInterval;
    
    @Column(name = "retention_days")
    private Integer retentionDays;
    
    @Column(name = "enabled")
    private Boolean enabled = true;
    
    @Column(name = "user_id")
    private Long userId;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    // 非持久化字段 - 保留给 Service 层使用
    @Transient
    private String thresholds;
    
    @Transient
    private String tags;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        updatedAt = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = LocalDateTime.now();
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    public String getMetricKey() { return metricKey; }
    public void setMetricKey(String metricKey) { this.metricKey = metricKey; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public MetricType getMetricType() { return metricType; }
    public void setMetricType(MetricType metricType) { this.metricType = metricType; }
    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
    public String getLabels() { return labels; }
    public void setLabels(String labels) { this.labels = labels; }
    public Double getMinValue() { return minValue; }
    public void setMinValue(Double minValue) { this.minValue = minValue; }
    public Double getMaxValue() { return maxValue; }
    public void setMaxValue(Double maxValue) { this.maxValue = maxValue; }
    public String getAggregation() { return aggregation; }
    public void setAggregation(String aggregation) { this.aggregation = aggregation; }
    public String getDataSource() { return dataSource; }
    public void setDataSource(String dataSource) { this.dataSource = dataSource; }
    public String getQueryTemplate() { return queryTemplate; }
    public void setQueryTemplate(String queryTemplate) { this.queryTemplate = queryTemplate; }
    public Integer getCollectionInterval() { return collectionInterval; }
    public void setCollectionInterval(Integer collectionInterval) { this.collectionInterval = collectionInterval; }
    public Integer getRetentionDays() { return retentionDays; }
    public void setRetentionDays(Integer retentionDays) { this.retentionDays = retentionDays; }
    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    
    // 非持久化字段的 getter/setter
    public String getThresholds() { return thresholds; }
    public void setThresholds(String thresholds) { this.thresholds = thresholds; }
    public String getTags() { return tags; }
    public void setTags(String tags) { this.tags = tags; }
}