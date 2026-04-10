package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_data_classification")
@Data
public class DataClassification {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "table_name", nullable = false)
    private String tableName;
    
    @Column(name = "column_name")
    private String columnName;
    
    @Column(name = "sensitivity_level")
    private String sensitivityLevel; // PUBLIC, INTERNAL, CONFIDENTIAL, SECRET
    
    @Column(name = "label")
    private String label; // Human-readable label, e.g., "PII", "Financial", "User Data"
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "tenant_id")
    private Long tenantId;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
    
    public DataClassification() {}
    
    public DataClassification(String tableName, String columnName, String sensitivityLevel) {
        this.tableName = tableName;
        this.columnName = columnName;
        this.sensitivityLevel = sensitivityLevel;
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }
}
