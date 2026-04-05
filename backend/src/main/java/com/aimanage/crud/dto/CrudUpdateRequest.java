package com.aimanage.crud.dto;

import java.util.List;
import java.util.Map;

public class CrudUpdateRequest {
    private String tableName;
    private Map<String, Object> data;
    private List<CrudQueryRequest.QueryCondition> conditions;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public Map<String, Object> getData() { return data; }
    public void setData(Map<String, Object> data) { this.data = data; }
    public List<CrudQueryRequest.QueryCondition> getConditions() { return conditions; }
    public void setConditions(List<CrudQueryRequest.QueryCondition> conditions) { this.conditions = conditions; }
}
