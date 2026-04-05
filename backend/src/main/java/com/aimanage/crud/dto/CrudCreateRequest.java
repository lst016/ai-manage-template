package com.aimanage.crud.dto;

import java.util.Map;

public class CrudCreateRequest {
    private String tableName;
    private Map<String, Object> data;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public Map<String, Object> getData() { return data; }
    public void setData(Map<String, Object> data) { this.data = data; }
}
