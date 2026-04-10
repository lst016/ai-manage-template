package com.aimanage.entity;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_data_catalog_field")
public class DataCatalogField {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private Long tableId;
    @Column(name = "field_name", nullable = false)
    private String fieldName;
    private String fieldAlias;
    private String description;
    @Column(name = "data_type", nullable = false)
    private String dataType;
    private Boolean isNullable;
    private Boolean isPrimaryKey;
    private Boolean isForeignKey;
    private Boolean isPartitionKey;
    private Boolean isIndexed;
    private String defaultValue;
    private Integer characterMaximumLength;
    private Integer numericPrecision;
    private Integer numericScale;
    
    @Column(columnDefinition = "JSON")
    private String sampleValues;
    
    @Column(name = "null_percentage")
    private BigDecimal nullPercentage;
    private Integer cardinality;
    private BigDecimal qualityScore;
    
    @Column(name = "business_terms", columnDefinition = "JSON")
    private String businessTerms;
    
    private Boolean isSensitive;
    private String sensitivityLevel;
    private Long userId;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    
    public Long getId() { return id; }
    public Long getTableId() { return tableId; }
    public String getFieldName() { return fieldName; }
    public String getFieldAlias() { return fieldAlias; }
    public String getDescription() { return description; }
    public String getDataType() { return dataType; }
    public Boolean getIsNullable() { return isNullable; }
    public Boolean getIsPrimaryKey() { return isPrimaryKey; }
    public Boolean getIsForeignKey() { return isForeignKey; }
    public Boolean getIsPartitionKey() { return isPartitionKey; }
    public Boolean getIsIndexed() { return isIndexed; }
    public String getDefaultValue() { return defaultValue; }
    public Integer getCharacterMaximumLength() { return characterMaximumLength; }
    public Integer getNumericPrecision() { return numericPrecision; }
    public Integer getNumericScale() { return numericScale; }
    public String getSampleValues() { return sampleValues; }
    public BigDecimal getNullPercentage() { return nullPercentage; }
    public Integer getCardinality() { return cardinality; }
    public BigDecimal getQualityScore() { return qualityScore; }
    public String getBusinessTerms() { return businessTerms; }
    public Boolean getIsSensitive() { return isSensitive; }
    public String getSensitivityLevel() { return sensitivityLevel; }
    public Long getUserId() { return userId; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }
    
    public void setId(Long id) { this.id = id; }
    public void setTableId(Long tableId) { this.tableId = tableId; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }
    public void setFieldAlias(String fieldAlias) { this.fieldAlias = fieldAlias; }
    public void setDescription(String description) { this.description = description; }
    public void setDataType(String dataType) { this.dataType = dataType; }
    public void setIsNullable(Boolean isNullable) { this.isNullable = isNullable; }
    public void setIsPrimaryKey(Boolean isPrimaryKey) { this.isPrimaryKey = isPrimaryKey; }
    public void setIsForeignKey(Boolean isForeignKey) { this.isForeignKey = isForeignKey; }
    public void setIsPartitionKey(Boolean isPartitionKey) { this.isPartitionKey = isPartitionKey; }
    public void setIsIndexed(Boolean isIndexed) { this.isIndexed = isIndexed; }
    public void setDefaultValue(String defaultValue) { this.defaultValue = defaultValue; }
    public void setCharacterMaximumLength(Integer characterMaximumLength) { this.characterMaximumLength = characterMaximumLength; }
    public void setNumericPrecision(Integer numericPrecision) { this.numericPrecision = numericPrecision; }
    public void setNumericScale(Integer numericScale) { this.numericScale = numericScale; }
    public void setSampleValues(String sampleValues) { this.sampleValues = sampleValues; }
    public void setNullPercentage(BigDecimal nullPercentage) { this.nullPercentage = nullPercentage; }
    public void setCardinality(Integer cardinality) { this.cardinality = cardinality; }
    public void setQualityScore(BigDecimal qualityScore) { this.qualityScore = qualityScore; }
    public void setBusinessTerms(String businessTerms) { this.businessTerms = businessTerms; }
    public void setIsSensitive(Boolean isSensitive) { this.isSensitive = isSensitive; }
    public void setSensitivityLevel(String sensitivityLevel) { this.sensitivityLevel = sensitivityLevel; }
    public void setUserId(Long userId) { this.userId = userId; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
