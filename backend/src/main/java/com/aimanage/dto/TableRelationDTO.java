package com.aimanage.dto;

import com.aimanage.entity.TableRelation;

public class TableRelationDTO {
    private Long id;
    private Long datasourceId;
    private String tableName;
    private String relationType;
    private String foreignTable;
    private String foreignKey;
    private String primaryKey;
    private String relationName;
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public Long getDatasourceId() { return datasourceId; }
    public void setDatasourceId(Long datasourceId) { this.datasourceId = datasourceId; }
    
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    
    public String getRelationType() { return relationType; }
    public void setRelationType(String relationType) { this.relationType = relationType; }
    
    public String getForeignTable() { return foreignTable; }
    public void setForeignTable(String foreignTable) { this.foreignTable = foreignTable; }
    
    public String getForeignKey() { return foreignKey; }
    public void setForeignKey(String foreignKey) { this.foreignKey = foreignKey; }
    
    public String getPrimaryKey() { return primaryKey; }
    public void setPrimaryKey(String primaryKey) { this.primaryKey = primaryKey; }
    
    public String getRelationName() { return relationName; }
    public void setRelationName(String relationName) { this.relationName = relationName; }
    
    // Convert to entity
    public TableRelation toEntity() {
        TableRelation entity = new TableRelation();
        entity.setId(this.id);
        entity.setDatasourceId(this.datasourceId);
        entity.setTableName(this.tableName);
        entity.setRelationType(this.relationType);
        entity.setForeignTable(this.foreignTable);
        entity.setForeignKey(this.foreignKey);
        entity.setPrimaryKey(this.primaryKey);
        entity.setRelationName(this.relationName);
        return entity;
    }
    
    // Create from entity
    public static TableRelationDTO fromEntity(TableRelation entity) {
        TableRelationDTO dto = new TableRelationDTO();
        dto.setId(entity.getId());
        dto.setDatasourceId(entity.getDatasourceId());
        dto.setTableName(entity.getTableName());
        dto.setRelationType(entity.getRelationType());
        dto.setForeignTable(entity.getForeignTable());
        dto.setForeignKey(entity.getForeignKey());
        dto.setPrimaryKey(entity.getPrimaryKey());
        dto.setRelationName(entity.getRelationName());
        return dto;
    }
}
