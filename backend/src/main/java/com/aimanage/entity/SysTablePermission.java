package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_table_permission")
public class SysTablePermission {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "tenant_id")
    private Long tenantId;
    
    @Column(name = "role_id")
    private Long roleId;
    
    @Column(name = "table_name", length = 100, nullable = false)
    private String tableName;
    
    @Column(name = "table_comment", length = 255)
    private String tableComment;
    
    @Column(name = "permission_level")
    private Integer permissionLevel;
    
    @Column(name = "allow_query")
    private Integer allowQuery;
    
    @Column(name = "allow_insert")
    private Integer allowInsert;
    
    @Column(name = "allow_update")
    private Integer allowUpdate;
    
    @Column(name = "allow_delete")
    private Integer allowDelete;
    
    @Column(name = "allow_export")
    private Integer allowExport;
    
    @Column(name = "create_time")
    private LocalDateTime createTime;
    
    @Column(name = "update_time")
    private LocalDateTime updateTime;
    
    @Column(name = "create_by")
    private Long createBy;
    
    @Column(name = "update_by")
    private Long updateBy;
    
    @Column(name = "deleted")
    private Integer deleted;
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }
    public Long getRoleId() { return roleId; }
    public void setRoleId(Long roleId) { this.roleId = roleId; }
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public String getTableComment() { return tableComment; }
    public void setTableComment(String tableComment) { this.tableComment = tableComment; }
    public Integer getPermissionLevel() { return permissionLevel; }
    public void setPermissionLevel(Integer permissionLevel) { this.permissionLevel = permissionLevel; }
    public Integer getAllowQuery() { return allowQuery; }
    public void setAllowQuery(Integer allowQuery) { this.allowQuery = allowQuery; }
    public Integer getAllowInsert() { return allowInsert; }
    public void setAllowInsert(Integer allowInsert) { this.allowInsert = allowInsert; }
    public Integer getAllowUpdate() { return allowUpdate; }
    public void setAllowUpdate(Integer allowUpdate) { this.allowUpdate = allowUpdate; }
    public Integer getAllowDelete() { return allowDelete; }
    public void setAllowDelete(Integer allowDelete) { this.allowDelete = allowDelete; }
    public Integer getAllowExport() { return allowExport; }
    public void setAllowExport(Integer allowExport) { this.allowExport = allowExport; }
    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }
    public Long getCreateBy() { return createBy; }
    public void setCreateBy(Long createBy) { this.createBy = createBy; }
    public Long getUpdateBy() { return updateBy; }
    public void setUpdateBy(Long updateBy) { this.updateBy = updateBy; }
    public Integer getDeleted() { return deleted; }
    public void setDeleted(Integer deleted) { this.deleted = deleted; }
}
