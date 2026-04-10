package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_data_catalog_table")
public class DataCatalogTable {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "catalog_key", unique = true, nullable = false)
    private String catalogKey;
    @Column(name = "database_name", nullable = false)
    private String databaseName;
    private String schemaName;
    @Column(name = "table_name", nullable = false)
    private String tableName;
    private String tableAlias;
    private String description;
    @Column(name = "table_type")
    private String tableType;
    private Long rowCount;
    private Long sizeBytes;
    @Column(name = "storage_format")
    private String storageFormat;
    private Long ownerId;
    private String ownerName;
    private String department;
    private String classification;
    
    @Column(columnDefinition = "JSON")
    private String tags;
    
    @Column(name = "quality_score")
    private BigDecimal qualityScore;
    @Column(name = "last_analyzed_at")
    private LocalDateTime lastAnalyzedAt;
    private Boolean isActive;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public String getCatalogKey() { return catalogKey; }
    public String getDatabaseName() { return databaseName; }
    public String getSchemaName() { return schemaName; }
    public String getTableName() { return tableName; }
    public String getTableAlias() { return tableAlias; }
    public String getDescription() { return description; }
    public String getTableType() { return tableType; }
    public Long getRowCount() { return rowCount; }
    public Long getSizeBytes() { return sizeBytes; }
    public String getStorageFormat() { return storageFormat; }
    public Long getOwnerId() { return ownerId; }
    public String getOwnerName() { return ownerName; }
    public String getDepartment() { return department; }
    public String getClassification() { return classification; }
    public String getTags() { return tags; }
    public BigDecimal getQualityScore() { return qualityScore; }
    public LocalDateTime getLastAnalyzedAt() { return lastAnalyzedAt; }
    public Boolean getIsActive() { return isActive; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setCatalogKey(String catalogKey) { this.catalogKey = catalogKey; }
    public void setDatabaseName(String databaseName) { this.databaseName = databaseName; }
    public void setSchemaName(String schemaName) { this.schemaName = schemaName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public void setTableAlias(String tableAlias) { this.tableAlias = tableAlias; }
    public void setDescription(String description) { this.description = description; }
    public void setTableType(String tableType) { this.tableType = tableType; }
    public void setRowCount(Long rowCount) { this.rowCount = rowCount; }
    public void setSizeBytes(Long sizeBytes) { this.sizeBytes = sizeBytes; }
    public void setStorageFormat(String storageFormat) { this.storageFormat = storageFormat; }
    public void setOwnerId(Long ownerId) { this.ownerId = ownerId; }
    public void setOwnerName(String ownerName) { this.ownerName = ownerName; }
    public void setDepartment(String department) { this.department = department; }
    public void setClassification(String classification) { this.classification = classification; }
    public void setTags(String tags) { this.tags = tags; }
    public void setQualityScore(BigDecimal qualityScore) { this.qualityScore = qualityScore; }
    public void setLastAnalyzedAt(LocalDateTime lastAnalyzedAt) { this.lastAnalyzedAt = lastAnalyzedAt; }
    public void setIsActive(Boolean isActive) { this.isActive = isActive; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
