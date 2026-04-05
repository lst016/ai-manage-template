package com.aimanage.dto;

import java.util.List;

/**
 * 配置导入导出 DTO
 * 用于完整的页面配置导入导出
 */
public class ConfigExportDTO {
    
    private String pageKey;
    private String pageName;
    private Long datasourceId;
    private String datasourceKey;
    private List<TableConfigItem> tableConfigs;
    private String createdAt;
    private String exportedBy;
    
    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }
    
    public String getPageName() { return pageName; }
    public void setPageName(String pageName) { this.pageName = pageName; }
    
    public Long getDatasourceId() { return datasourceId; }
    public void setDatasourceId(Long datasourceId) { this.datasourceId = datasourceId; }
    
    public String getDatasourceKey() { return datasourceKey; }
    public void setDatasourceKey(String datasourceKey) { this.datasourceKey = datasourceKey; }
    
    public List<TableConfigItem> getTableConfigs() { return tableConfigs; }
    public void setTableConfigs(List<TableConfigItem> tableConfigs) { this.tableConfigs = tableConfigs; }
    
    public String getCreatedAt() { return createdAt; }
    public void setCreatedAt(String createdAt) { this.createdAt = createdAt; }
    
    public String getExportedBy() { return exportedBy; }
    public void setExportedBy(String exportedBy) { this.exportedBy = exportedBy; }
    
    /**
     * 表配置项
     */
    public static class TableConfigItem {
        private String tableName;
        private Object config;
        
        public String getTableName() { return tableName; }
        public void setTableName(String tableName) { this.tableName = tableName; }
        
        public Object getConfig() { return config; }
        public void setConfig(Object config) { this.config = config; }
    }
}
