package com.aimanage.crud.dto;

import java.util.List;

public class CrudDeleteRequest {
    private String tableName;
    private List<CrudQueryRequest.QueryCondition> conditions;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public List<CrudQueryRequest.QueryCondition> getConditions() { return conditions; }
    public void setConditions(List<CrudQueryRequest.QueryCondition> conditions) { this.conditions = conditions; }
}
