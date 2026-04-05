package com.aimanage.dto;

import java.util.List;

/**
 * 表格列配置（用于 AI 数据解读）
 */
public class ColumnConfig {
    
    private String field;        // 字段名
    private String title;        // 显示标题
    private String type;         // 类型: text, number, enum, date
    private Boolean important;   // 是否为重点字段
    private Boolean keyField;    // 是否为关键字段
    private List<EnumConfig> enums;  // 枚举配置
    
    public ColumnConfig() {}
    
    public ColumnConfig(String field, String title, String type) {
        this.field = field;
        this.title = title;
        this.type = type;
    }
    
    // Getters and Setters
    public String getField() { return field; }
    public void setField(String field) { this.field = field; }
    
    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }
    
    public String getType() { return type; }
    public void setType(String type) { this.type = type; }
    
    public Boolean getImportant() { return important; }
    public void setImportant(Boolean important) { this.important = important; }
    
    public Boolean getKeyField() { return keyField; }
    public void setKeyField(Boolean keyField) { this.keyField = keyField; }
    
    public List<EnumConfig> getEnums() { return enums; }
    public void setEnums(List<EnumConfig> enums) { this.enums = enums; }
    
    // Builder
    public static ColumnConfigBuilder builder() {
        return new ColumnConfigBuilder();
    }
    
    public static class ColumnConfigBuilder {
        private String field;
        private String title;
        private String type;
        private Boolean important;
        private Boolean keyField;
        private List<EnumConfig> enums;
        
        public ColumnConfigBuilder field(String field) { this.field = field; return this; }
        public ColumnConfigBuilder title(String title) { this.title = title; return this; }
        public ColumnConfigBuilder type(String type) { this.type = type; return this; }
        public ColumnConfigBuilder important(Boolean important) { this.important = important; return this; }
        public ColumnConfigBuilder keyField(Boolean keyField) { this.keyField = keyField; return this; }
        public ColumnConfigBuilder enums(List<EnumConfig> enums) { this.enums = enums; return this; }
        
        public ColumnConfig build() {
            ColumnConfig config = new ColumnConfig();
            config.field = this.field;
            config.title = this.title;
            config.type = this.type;
            config.important = this.important;
            config.keyField = this.keyField;
            config.enums = this.enums;
            return config;
        }
    }
}
