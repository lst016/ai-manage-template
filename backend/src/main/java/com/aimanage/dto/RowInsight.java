package com.aimanage.dto;

import java.util.List;
import java.util.Map;

/**
 * 行数据 AI 解读结果
 */
public class RowInsight {
    
    private String summary;                           // 摘要文本
    private List<HighlightItem> highlights;            // 重点项
    private List<AlertItem> alerts;                   // 告警项
    private Map<String, String> explanations;          // 字段解释
    
    public RowInsight() {}
    
    // Getters and Setters
    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }
    
    public List<HighlightItem> getHighlights() { return highlights; }
    public void setHighlights(List<HighlightItem> highlights) { this.highlights = highlights; }
    
    public List<AlertItem> getAlerts() { return alerts; }
    public void setAlerts(List<AlertItem> alerts) { this.alerts = alerts; }
    
    public Map<String, String> getExplanations() { return explanations; }
    public void setExplanations(Map<String, String> explanations) { this.explanations = explanations; }
    
    // Builder
    public static RowInsightBuilder builder() {
        return new RowInsightBuilder();
    }
    
    public static class RowInsightBuilder {
        private String summary;
        private List<HighlightItem> highlights;
        private List<AlertItem> alerts;
        private Map<String, String> explanations;
        
        public RowInsightBuilder summary(String summary) { this.summary = summary; return this; }
        public RowInsightBuilder highlights(List<HighlightItem> highlights) { this.highlights = highlights; return this; }
        public RowInsightBuilder alerts(List<AlertItem> alerts) { this.alerts = alerts; return this; }
        public RowInsightBuilder explanations(Map<String, String> explanations) { this.explanations = explanations; return this; }
        
        public RowInsight build() {
            RowInsight insight = new RowInsight();
            insight.summary = this.summary;
            insight.highlights = this.highlights;
            insight.alerts = this.alerts;
            insight.explanations = this.explanations;
            return insight;
        }
    }
    
    /**
     * 重点项
     */
    public static class HighlightItem {
        private String field;        // 字段名
        private String value;        // 字段值
        private String importance;   // 重要程度: high, medium, low
        
        public HighlightItem() {}
        
        public HighlightItem(String field, String value, String importance) {
            this.field = field;
            this.value = value;
            this.importance = importance;
        }
        
        // Getters and Setters
        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        
        public String getValue() { return value; }
        public void setValue(String value) { this.value = value; }
        
        public String getImportance() { return importance; }
        public void setImportance(String importance) { this.importance = importance; }
        
        public static HighlightItemBuilder builder() {
            return new HighlightItemBuilder();
        }
        
        public static class HighlightItemBuilder {
            private String field;
            private String value;
            private String importance;
            
            public HighlightItemBuilder field(String field) { this.field = field; return this; }
            public HighlightItemBuilder value(String value) { this.value = value; return this; }
            public HighlightItemBuilder importance(String importance) { this.importance = importance; return this; }
            
            public HighlightItem build() {
                return new HighlightItem(field, value, importance);
            }
        }
    }
    
    /**
     * 告警项
     */
    public static class AlertItem {
        private String field;        // 字段名
        private String value;        // 字段值
        private String alertType;    // 告警类型: anomaly, warning, info
        private String message;      // 告警消息
        
        public AlertItem() {}
        
        public AlertItem(String field, String value, String alertType, String message) {
            this.field = field;
            this.value = value;
            this.alertType = alertType;
            this.message = message;
        }
        
        // Getters and Setters
        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        
        public String getValue() { return value; }
        public void setValue(String value) { this.value = value; }
        
        public String getAlertType() { return alertType; }
        public void setAlertType(String alertType) { this.alertType = alertType; }
        
        public String getMessage() { return message; }
        public void setMessage(String message) { this.message = message; }
        
        public static AlertItemBuilder builder() {
            return new AlertItemBuilder();
        }
        
        public static class AlertItemBuilder {
            private String field;
            private String value;
            private String alertType;
            private String message;
            
            public AlertItemBuilder field(String field) { this.field = field; return this; }
            public AlertItemBuilder value(String value) { this.value = value; return this; }
            public AlertItemBuilder alertType(String alertType) { this.alertType = alertType; return this; }
            public AlertItemBuilder message(String message) { this.message = message; return this; }
            
            public AlertItem build() {
                return new AlertItem(field, value, alertType, message);
            }
        }
    }
}
