package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_data_lineage_v2")
public class DataLineageV2 {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "lineage_key", unique = true, nullable = false)
    private String lineageKey;
    private Long sourceTableId;
    private Long sourceFieldId;
    private String sourceCatalogKey;
    private Long targetTableId;
    private Long targetFieldId;
    private String targetCatalogKey;
    private String transformType;
    private String transformLogic;
    private String sqlExpression;
    private String jobName;
    @Column(name = "schedule_interval")
    private String schedule;
    private Boolean isActive;
    private String confidenceLevel;
    private LocalDateTime lastVerifiedAt;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getLineageKey() { return lineageKey; }
    public Long getSourceTableId() { return sourceTableId; }
    public Long getSourceFieldId() { return sourceFieldId; }
    public String getSourceCatalogKey() { return sourceCatalogKey; }
    public Long getTargetTableId() { return targetTableId; }
    public Long getTargetFieldId() { return targetFieldId; }
    public String getTargetCatalogKey() { return targetCatalogKey; }
    public String getTransformType() { return transformType; }
    public String getTransformLogic() { return transformLogic; }
    public String getSqlExpression() { return sqlExpression; }
    public String getJobName() { return jobName; }
    public String getSchedule() { return schedule; }
    public Boolean getIsActive() { return isActive; }
    public String getConfidenceLevel() { return confidenceLevel; }
    public LocalDateTime getLastVerifiedAt() { return lastVerifiedAt; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setLineageKey(String lineageKey) { this.lineageKey = lineageKey; }
    public void setSourceTableId(Long sourceTableId) { this.sourceTableId = sourceTableId; }
    public void setSourceFieldId(Long sourceFieldId) { this.sourceFieldId = sourceFieldId; }
    public void setSourceCatalogKey(String sourceCatalogKey) { this.sourceCatalogKey = sourceCatalogKey; }
    public void setTargetTableId(Long targetTableId) { this.targetTableId = targetTableId; }
    public void setTargetFieldId(Long targetFieldId) { this.targetFieldId = targetFieldId; }
    public void setTargetCatalogKey(String targetCatalogKey) { this.targetCatalogKey = targetCatalogKey; }
    public void setTransformType(String transformType) { this.transformType = transformType; }
    public void setTransformLogic(String transformLogic) { this.transformLogic = transformLogic; }
    public void setSqlExpression(String sqlExpression) { this.sqlExpression = sqlExpression; }
    public void setJobName(String jobName) { this.jobName = jobName; }
    public void setSchedule(String schedule) { this.schedule = schedule; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setConfidenceLevel(String confidenceLevel) { this.confidenceLevel = confidenceLevel; }
    public void setLastVerifiedAt(LocalDateTime lastVerifiedAt) { this.lastVerifiedAt = lastVerifiedAt; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
