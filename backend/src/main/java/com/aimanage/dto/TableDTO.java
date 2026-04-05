package com.aimanage.dto;

public class TableDTO {
    
    private String tableName;
    private String tableComment;
    private String engine;
    private Long dataLength;
    private String createTime;
    
    // Constructor
    public TableDTO() {}
    
    public TableDTO(String tableName, String tableComment) {
        this.tableName = tableName;
        this.tableComment = tableComment;
    }
    
    // Getters and Setters
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    
    public String getTableComment() { return tableComment; }
    public void setTableComment(String tableComment) { this.tableComment = tableComment; }
    
    public String getEngine() { return engine; }
    public void setEngine(String engine) { this.engine = engine; }
    
    public Long getDataLength() { return dataLength; }
    public void setDataLength(Long dataLength) { this.dataLength = dataLength; }
    
    public String getCreateTime() { return createTime; }
    public void setCreateTime(String createTime) { this.createTime = createTime; }
}
