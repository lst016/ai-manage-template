package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_role_permission_v2")
public class RolePermission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "role_id", nullable = false)
    private Long roleId;
    
    @Column(name = "table_name", length = 100, nullable = false)
    private String tableName;
    
    @Column(name = "permission_type", length = 20, nullable = false)
    private String permissionType;
    
    @Column(name = "field_name", length = 100)
    private String fieldName;
    
    @Column(name = "create_time")
    private LocalDateTime createTime;
    
    public RolePermission() {
    }
    
    public RolePermission(Long roleId, String tableName, String permissionType, String fieldName) {
        this.roleId = roleId;
        this.tableName = tableName;
        this.permissionType = permissionType;
        this.fieldName = fieldName;
        this.createTime = LocalDateTime.now();
    }
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getRoleId() { return roleId; }
    public void setRoleId(Long roleId) { this.roleId = roleId; }
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public String getPermissionType() { return permissionType; }
    public void setPermissionType(String permissionType) { this.permissionType = permissionType; }
    public String getFieldName() { return fieldName; }
    public void setFieldName(String fieldName) { this.fieldName = fieldName; }
    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
}
