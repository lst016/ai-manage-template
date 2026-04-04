package com.aimanage.dto;

import java.util.Map;

public class TablePermissionDTO {
    private String tableName;
    private String permission;  // read, write, admin, none
    private Map<String, FieldPermission> fields;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public String getPermission() { return permission; }
    public void setPermission(String permission) { this.permission = permission; }
    public Map<String, FieldPermission> getFields() { return fields; }
    public void setFields(Map<String, FieldPermission> fields) { this.fields = fields; }

    public static class FieldPermission {
        private boolean visible;
        private boolean editable;

        public boolean isVisible() { return visible; }
        public void setVisible(boolean visible) { this.visible = visible; }
        public boolean isEditable() { return editable; }
        public void setEditable(boolean editable) { this.editable = editable; }
    }
}
