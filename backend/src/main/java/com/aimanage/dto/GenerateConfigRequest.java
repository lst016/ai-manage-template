package com.aimanage.dto;

public class GenerateConfigRequest {
    private String description;    // 自然语言描述
    private String datasourceKey; // 数据源 key
    
    public GenerateConfigRequest() {}
    
    public String getDescription() {
        return description;
    }
    
    public void setDescription(String description) {
        this.description = description;
    }
    
    public String getDatasourceKey() {
        return datasourceKey;
    }
    
    public void setDatasourceKey(String datasourceKey) {
        this.datasourceKey = datasourceKey;
    }
}
