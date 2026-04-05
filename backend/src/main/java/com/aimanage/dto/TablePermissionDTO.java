package com.aimanage.dto;

import lombok.Data;
import java.util.Map;

@Data
public class TablePermissionDTO {
    private String tableName;
    private String permission;  // read, write, admin, none
    private Map<String, FieldPermission> fields;
    
    // 新增字段
    private Long tenantId;
    private Long roleId;
    private Integer permissionLevel; // 1-只读，2-读写，3-完全控制
    private Integer allowQuery;
    private Integer allowInsert;
    private Integer allowUpdate;
    private Integer allowDelete;
    private Integer allowExport;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public String getPermission() { return permission; }
    public void setPermission(String permission) { this.permission = permission; }
    public Map<String, FieldPermission> getFields() { return fields; }
    public void setFields(Map<String, FieldPermission> fields) { this.fields = fields; }
    public Long getTenantId() { return tenantId; }
    public void setTenantId(Long tenantId) { this.tenantId = tenantId; }
    public Long getRoleId() { return roleId; }
    public void setRoleId(Long roleId) { this.roleId = roleId; }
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

    public static class FieldPermission {
        private boolean visible;
        private boolean editable;

        public boolean isVisible() { return visible; }
        public void setVisible(boolean visible) { this.visible = visible; }
        public boolean isEditable() { return editable; }
        public void setEditable(boolean editable) { this.editable = editable; }
    }
}
