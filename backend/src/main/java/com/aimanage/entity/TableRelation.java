package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "table_relation")
public class TableRelation {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "datasource_id", nullable = false)
    private Long datasourceId;
    
    @Column(name = "table_name", nullable = false, length = 100)
    private String tableName;
    
    @Column(name = "relation_type", length = 20)
    private String relationType;  // many2one / one2many / many2many
    
    @Column(name = "foreign_table", length = 100)
    private String foreignTable;  // 关联的表
    
    @Column(name = "foreign_key", length = 100)
    private String foreignKey;  // 外键字段
    
    @Column(name = "primary_key", length = 100)
    private String primaryKey;  // 主键字段
    
    @Column(name = "relation_name", length = 100)
    private String relationName;  // 关系名称，如 "订单-用户"
    
    @Column(name = "create_time")
    private LocalDateTime createTime;
    
    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
    }
    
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
    
    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
}
