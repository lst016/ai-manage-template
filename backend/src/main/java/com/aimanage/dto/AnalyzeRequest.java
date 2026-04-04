package com.aimanage.dto;

import java.util.List;

public class AnalyzeRequest {
    private String tableName;
    private List<String> metrics;  // COUNT(*), SUM(field), AVG(field), MAX(field), MIN(field)
    private List<String> groupBy;  // 分组字段
    private List<DynamicQueryRequest.SearchCondition> conditions;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public List<String> getMetrics() { return metrics; }
    public void setMetrics(List<String> metrics) { this.metrics = metrics; }
    public List<String> getGroupBy() { return groupBy; }
    public void setGroupBy(List<String> groupBy) { this.groupBy = groupBy; }
    public List<DynamicQueryRequest.SearchCondition> getConditions() { return conditions; }
    public void setConditions(List<DynamicQueryRequest.SearchCondition> conditions) { this.conditions = conditions; }
}
