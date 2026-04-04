package com.aimanage.dto;

public class NaturalQueryRequest {
    private String message;
    private String tableName;
    
    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
}