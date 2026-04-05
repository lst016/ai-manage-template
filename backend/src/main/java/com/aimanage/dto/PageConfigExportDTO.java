package com.aimanage.dto;

/**
 * 页面配置导出格式
 */
public class PageConfigExportDTO {
    private String pageKey;
    private String pageName;
    private String datasourceKey;
    private Object config;
    private String exportTime;
    private String exportBy;
    
    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }
    
    public String getPageName() { return pageName; }
    public void setPageName(String pageName) { this.pageName = pageName; }
    
    public String getDatasourceKey() { return datasourceKey; }
    public void setDatasourceKey(String datasourceKey) { this.datasourceKey = datasourceKey; }
    
    public Object getConfig() { return config; }
    public void setConfig(Object config) { this.config = config; }
    
    public String getExportTime() { return exportTime; }
    public void setExportTime(String exportTime) { this.exportTime = exportTime; }
    
    public String getExportBy() { return exportBy; }
    public void setExportBy(String exportBy) { this.exportBy = exportBy; }
}
