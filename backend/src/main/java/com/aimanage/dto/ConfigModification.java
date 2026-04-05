package com.aimanage.dto;

/**
 * 配置修改指令
 */
public class ConfigModification {
    
    private String type;       // column_type, add_column, remove_column, column_width, feature
    private String field;      // 字段名
    private String title;      // 字段标题
    private Object newValue;   // 新值
    private Integer width;     // 列宽
    private String feature;    // 功能名 (create/update/delete/export)
    private Boolean enabled;   // 是否启用
    
    public ConfigModification() {}
    
    public static Builder builder() {
        return new Builder();
    }
    
    public static class Builder {
        private final ConfigModification mod = new ConfigModification();
        
        public Builder type(String type) { mod.type = type; return this; }
        public Builder field(String field) { mod.field = field; return this; }
        public Builder title(String title) { mod.title = title; return this; }
        public Builder newValue(Object newValue) { mod.newValue = newValue; return this; }
        public Builder width(Integer width) { mod.width = width; return this; }
        public Builder feature(String feature) { mod.feature = feature; return this; }
        public Builder enabled(Boolean enabled) { mod.enabled = enabled; return this; }
        
        public ConfigModification build() {
            return mod;
        }
    }
    
    // Getters and Setters
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public String getField() { return field; }
    public void setField(String field) { this.field = field; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    
    public Object getNewValue() { return newValue; }
    public void setNewValue(Object newValue) { this.newValue = newValue; }
    
    public Integer getWidth() { return width; }
    public void setWidth(Integer width) { this.width = width; }
    
    public String getFeature() { return feature; }
    public void setFeature(String feature) { this.feature = feature; }
    
    public Boolean getEnabled() { return enabled; }
    public void setEnabled(Boolean enabled) { this.enabled = enabled; }
}
