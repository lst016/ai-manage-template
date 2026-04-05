package com.aimanage.crud.dto;

import java.util.List;

public class BatchDeleteRequest {
    private String table;
    private List<Long> ids;
    
    public String getTable() {
        return table;
    }
    
    public void setTable(String table) {
        this.table = table;
    }
    
    public List<Long> getIds() {
        return ids;
    }
    
    public void setIds(List<Long> ids) {
        this.ids = ids;
    }
}
