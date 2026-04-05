package com.aimanage.dto;

import java.util.List;
import java.util.Map;

/**
 * 选中行数据摘要请求
 */
public class RowInsightRequest {
    
    private Map<String, Object> rowData;   // 行数据
    private List<ColumnConfig> columns;    // 列配置
    
    public RowInsightRequest() {}
    
    public RowInsightRequest(Map<String, Object> rowData, List<ColumnConfig> columns) {
        this.rowData = rowData;
        this.columns = columns;
    }
    
    // Getters and Setters
    public Map<String, Object> getRowData() { return rowData; }
    public void setRowData(Map<String, Object> rowData) { this.rowData = rowData; }
    
    public List<ColumnConfig> getColumns() { return columns; }
    public void setColumns(List<ColumnConfig> columns) { this.columns = columns; }
}
