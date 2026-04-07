package com.aimanage.entity;

import com.fasterxml.jackson.annotation.JsonRawValue;
import lombok.Data;
import jakarta.persistence.*;
import java.sql.Timestamp;

/**
 * 数据源实体
 * 用于存储仪表盘可用的外部数据源配置
 */
@Data
@Entity
@Table(name = "sys_data_source")
public class DashboardDatasource {
    
    /**
     * 数据源ID
     */
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    /**
     * 数据源名称
     */
    @Column(name = "name", nullable = false, length = 100)
    private String name;
    
    /**
     * 数据源类型: MYSQL/POSTGRESQL/API
     */
    @Column(name = "type", nullable = false, length = 50)
    private String type;
    
    /**
     * 连接配置 (JSON格式)
     * 存储数据源连接信息
     * 例如: {"host":"","port":3306,"database":"","username":"","password":"","apiUrl":""}
     */
    @Column(name = "config", columnDefinition = "JSON")
    @JsonRawValue
    private String config;
    
    /**
     * 创建人ID
     */
    @Column(name = "created_by")
    private Long createdBy;
    
    /**
     * 创建时间
     */
    @Column(name = "created_at")
    private Timestamp createdAt;
    
    /**
     * 更新人ID
     */
    @Column(name = "updated_by")
    private Long updatedBy;
    
    /**
     * 更新时间
     */
    @Column(name = "updated_at")
    private Timestamp updatedAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = new Timestamp(System.currentTimeMillis());
        updatedAt = new Timestamp(System.currentTimeMillis());
    }
    
    @PreUpdate
    protected void onUpdate() {
        updatedAt = new Timestamp(System.currentTimeMillis());
    }
}
