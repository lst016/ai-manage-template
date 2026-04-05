package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "datasource_config")
public class DataSourceConfig {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "ds_key", unique = true, nullable = false, length = 50)
    private String dsKey;
    
    @Column(name = "ds_name", length = 100)
    private String dsName;
    
    @Column(name = "ds_type", length = 20)
    private String dsType;
    
    @Column(length = 100)
    private String host;
    
    private Integer port;
    
    @Column(name = "database_name", length = 100)
    private String databaseName;
    
    @Column(length = 50)
    private String username;
    
    @Column(length = 100)
    private String password;
    
    @Column(name = "connection_info", columnDefinition = "JSON")
    private String connectionInfo;
    
    @Column(name = "create_time")
    private LocalDateTime createTime;
    
    @Column(name = "update_time")
    private LocalDateTime updateTime;
    
    @PrePersist
    protected void onCreate() {
        createTime = LocalDateTime.now();
        updateTime = LocalDateTime.now();
    }
    
    @PreUpdate
    protected void onUpdate() {
        updateTime = LocalDateTime.now();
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
    
    public LocalDateTime getCreateTime() { return createTime; }
    public void setCreateTime(LocalDateTime createTime) { this.createTime = createTime; }
    
    public LocalDateTime getUpdateTime() { return updateTime; }
    public void setUpdateTime(LocalDateTime updateTime) { this.updateTime = updateTime; }
}
