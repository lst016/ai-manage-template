package com.aimanage.dto;

public class DataSourceDTO {
    
    private Long id;
    private String dsKey;
    private String dsName;
    private String dsType;
    private String host;
    private Integer port;
    private String databaseName;
    private String username;
    private String password;
    private String connectionInfo;
    
    // Constructor
    public DataSourceDTO() {}
    
    public DataSourceDTO(Long id, String dsKey, String dsName, String dsType, 
                         String host, Integer port, String databaseName, 
                         String username, String connectionInfo) {
        this.id = id;
        this.dsKey = dsKey;
        this.dsName = dsName;
        this.dsType = dsType;
        this.host = host;
        this.port = port;
        this.databaseName = databaseName;
        this.username = username;
        this.connectionInfo = connectionInfo;
    }
    
    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    
    public String getDsKey() { return dsKey; }
    public void setDsKey(String dsKey) { this.dsKey = dsKey; }
    
    public String getDsName() { return dsName; }
    public void setDsName(String dsName) { this.dsName = dsName; }
    
    public String getDsType() { return dsType; }
    public void setDsType(String dsType) { this.dsType = dsType; }
    
    public String getHost() { return host; }
    public void setHost(String host) { this.host = host; }
    
    public Integer getPort() { return port; }
    public void setPort(Integer port) { this.port = port; }
    
    public String getDatabaseName() { return databaseName; }
    public void setDatabaseName(String databaseName) { this.databaseName = databaseName; }
    
    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }
    
    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }
    
    public String getConnectionInfo() { return connectionInfo; }
    public void setConnectionInfo(String connectionInfo) { this.connectionInfo = connectionInfo; }
}
