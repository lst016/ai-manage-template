package com.aimanage.entity;

import com.aimanage.entity.enums.AlertSeverity;
import jakarta.persistence.*;
import java.time.LocalDateTime;

/**
 * 告警规则实体
 */
@Entity
@Table(name = "sys_alert_rule")
public class AlertRule {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "rule_name", nullable = false, length = 100)
    private String name;
    
    @Column(name = "rule_key", nullable = false, unique = true, length = 100)
    private String alertKey;
    
    @Column(name = "description", length = 500)
    private String description;
    
    @Column(name = "metric_key", length = 100)
    private String metricKey;
    
    @Column(name = "condition_type", nullable = false, length = 20)
    private String conditionType;
    
    @Column(name = "operator", nullable = false, length = 10)
    private String operator;
    
    @Column(name = "threshold_value")
    private Double thresholdValue;
    
    @Column(name = "threshold_min")
    private Double thresholdMin;
    
    @Column(name = "threshold_max")
    private Double thresholdMax;
    
    @Enumerated(EnumType.STRING)
    @Column(name = "severity", nullable = false, length = 10)
    private AlertSeverity severity;
    
    @Column(name = "evaluation_interval")
    private Integer evaluationInterval = 60;
    
    @Column(name = "consecutive_count")
    private Integer consecutiveCount = 1;
    
    @Column(name = "check_window")
    private Integer checkWindow = 300;
    
    @Column(name = "enabled")
    private Boolean enabled = true;
    
    @Column(name = "channels", length = 500)
    private String notificationChannelIds;
    
    @Column(name = "labels", length = 500)
    private String labels;
    
    @Column(name = "user_id")
    private Long userId = 0L;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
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
    public String getAlertKey() { return alertKey; }
    public void setAlertKey(String alertKey) { this.alertKey = alertKey; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
    public String getMetricKey() { return metricKey; }
    public void setMetricKey(String metricKey) { this.metricKey = metricKey; }
    public String getConditionType() { return conditionType; }
    public void setConditionType(String conditionType) { this.conditionType = conditionType; }
    public String getOperator() { return operator; }
    public void setOperator(String operator) { this.operator = operator; }
    public Double getThresholdValue() { return thresholdValue; }
    public void setThresholdValue(Double thresholdValue) { this.thresholdValue = thresholdValue; }
    public Double getThresholdMin() { return thresholdMin; }
    public void setThresholdMin(Double thresholdMin) { this.thresholdMin = thresholdMin; }
    public Double getThresholdMax() { return thresholdMax; }
    public void setThresholdMax(Double thresholdMax) { this.thresholdMax = thresholdMax; }
    public AlertSeverity getSeverity() { return severity; }
    public void setSeverity(AlertSeverity severity) { this.severity = severity; }
    public Integer getEvaluationInterval() { return evaluationInterval; }
    public void setEvaluationInterval(Integer evaluationInterval) { this.evaluationInterval = evaluationInterval; }
    public Integer getConsecutiveCount() { return consecutiveCount; }
    public void setConsecutiveCount(Integer consecutiveCount) { this.consecutiveCount = consecutiveCount; }
    public Integer getCheckWindow() { return checkWindow; }
    public void setCheckWindow(Integer checkWindow) { this.checkWindow = checkWindow; }
    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
    public String getNotificationChannelIds() { return notificationChannelIds; }
    public void setNotificationChannelIds(String notificationChannelIds) { this.notificationChannelIds = notificationChannelIds; }
    public String getLabels() { return labels; }
    public void setLabels(String labels) { this.labels = labels; }
    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}