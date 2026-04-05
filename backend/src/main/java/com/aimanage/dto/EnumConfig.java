package com.aimanage.dto;

/**
 * 枚举选项配置
 */
public class EnumConfig {
    
    private String label;       // 显示标签
    private Object value;        // 实际值
    private String color;        // 颜色
    
    public EnumConfig() {}
    
    public EnumConfig(String label, Object value) {
        this.label = label;
        this.value = value;
    }
    
    public EnumConfig(String label, Object value, String color) {
        this.label = label;
        this.value = value;
        this.color = color;
    }
    
    // Getters and Setters
    public String getLabel() { return label; }
    public void setLabel(String label) { this.label = label; }
    
    public Object getValue() { return value; }
    public void setValue(Object value) { this.value = value; }
    
    public String getColor() { return color; }
    public void setColor(String color) { this.color = color; }
    
    // Builder
    public static EnumConfigBuilder builder() {
        return new EnumConfigBuilder();
    }
    
    public static class EnumConfigBuilder {
        private String label;
        private Object value;
        private String color;
        
        public EnumConfigBuilder label(String label) { this.label = label; return this; }
        public EnumConfigBuilder value(Object value) { this.value = value; return this; }
        public EnumConfigBuilder color(String color) { this.color = color; return this; }
        
        public EnumConfig build() {
            EnumConfig config = new EnumConfig();
            config.label = this.label;
            config.value = this.value;
            config.color = this.color;
            return config;
        }
    }
}
