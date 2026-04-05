package com.aimanage.crud.dto;

public class SoftDeleteRequest {
    private String table;
    private Long id;
    private String softDeleteField;
    
    public String getTable() {
        return table;
    }
    
    public void setTable(String table) {
        this.table = table;
    }
    
    public Long getId() {
        return id;
    }
    
    public void setId(Long id) {
        this.id = id;
    }
    
    public String getSoftDeleteField() {
        return softDeleteField;
    }
    
    public void setSoftDeleteField(String softDeleteField) {
        this.softDeleteField = softDeleteField;
    }
}
