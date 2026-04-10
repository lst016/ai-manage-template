package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_data_quality_rule")
public class DataQualityRule {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "rule_key", nullable = false)
    private String ruleKey;
    private Long tableId;
    private Long fieldId;
    @Column(name = "rule_type", nullable = false)
    private String ruleType;
    @Column(name = "rule_name", nullable = false)
    private String ruleName;
    private String description;
    @Column(name = "check_query", nullable = false, columnDefinition = "TEXT")
    private String checkQuery;
    private BigDecimal thresholdMin;
    private BigDecimal thresholdMax;
    
    @Column(columnDefinition = "JSON")
    private String errorValues;
    
    @Column(name = "dimension_type")
    private String dimension;
    private String severity;
    @Column(name = "schedule_interval")
    private String schedule;
    private LocalDateTime lastCheckAt;
    private String lastStatus;
    private BigDecimal lastScore;
    private Boolean isActive;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Boolean getIsActive() { return isActive; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    
    public Long getId() { return id; }
    public String getRuleKey() { return ruleKey; }
    public Long getTableId() { return tableId; }
    public Long getFieldId() { return fieldId; }
    public String getRuleType() { return ruleType; }
    public String getRuleName() { return ruleName; }
    public String getDescription() { return description; }
    public String getCheckQuery() { return checkQuery; }
    public BigDecimal getThresholdMin() { return thresholdMin; }
    public BigDecimal getThresholdMax() { return thresholdMax; }
    public String getErrorValues() { return errorValues; }
    public String getDimension() { return dimension; }
    public String getSeverity() { return severity; }
    public String getSchedule() { return schedule; }
    public LocalDateTime getLastCheckAt() { return lastCheckAt; }
    public String getLastStatus() { return lastStatus; }
    public BigDecimal getLastScore() { return lastScore; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setRuleKey(String ruleKey) { this.ruleKey = ruleKey; }
    public void setTableId(Long tableId) { this.tableId = tableId; }
    public void setFieldId(Long fieldId) { this.fieldId = fieldId; }
    public void setRuleType(String ruleType) { this.ruleType = ruleType; }
    public void setRuleName(String ruleName) { this.ruleName = ruleName; }
    public void setDescription(String description) { this.description = description; }
    public void setCheckQuery(String checkQuery) { this.checkQuery = checkQuery; }
    public void setThresholdMin(BigDecimal thresholdMin) { this.thresholdMin = thresholdMin; }
    public void setThresholdMax(BigDecimal thresholdMax) { this.thresholdMax = thresholdMax; }
    public void setErrorValues(String errorValues) { this.errorValues = errorValues; }
    public void setDimension(String dimension) { this.dimension = dimension; }
    public void setSeverity(String severity) { this.severity = severity; }
    public void setSchedule(String schedule) { this.schedule = schedule; }
    public void setLastCheckAt(LocalDateTime lastCheckAt) { this.lastCheckAt = lastCheckAt; }
    public void setLastStatus(String lastStatus) { this.lastStatus = lastStatus; }
    public void setLastScore(BigDecimal lastScore) { this.lastScore = lastScore; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
