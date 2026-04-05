package com.aimanage.dto;

import java.util.List;
import java.util.Map;

/**
 * 批量行对比分析请求
 */
public class BatchInsightRequest {
    
    private List<Map<String, Object>> rows;     // 行数据列表
    private List<ColumnConfig> columns;          // 列配置
    
    public BatchInsightRequest() {}
    
    public BatchInsightRequest(List<Map<String, Object>> rows, List<ColumnConfig> columns) {
        this.rows = rows;
        this.columns = columns;
    }
    
    // Getters and Setters
    public List<Map<String, Object>> getRows() { return rows; }
    public void setRows(List<Map<String, Object>> rows) { this.rows = rows; }
    
    public List<ColumnConfig> getColumns() { return columns; }
    public void setColumns(List<ColumnConfig> columns) { this.columns = columns; }
}
