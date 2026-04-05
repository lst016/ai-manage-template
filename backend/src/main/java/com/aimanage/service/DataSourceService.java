package com.aimanage.service;

import com.aimanage.dto.ColumnDTO;
import com.aimanage.dto.DataSourceDTO;
import com.aimanage.dto.TableDTO;
import com.aimanage.entity.DataSourceConfig;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DataSourceService {
    
    // 缓存动态数据源
    private final Map<Long, DataSource> dataSourceCache = new ConcurrentHashMap<>();
    
    private final ConfigService configService;
    
    public DataSourceService(ConfigService configService) {
        this.configService = configService;
    }
    
    /**
     * 测试数据库连接
     */
    public boolean testConnection(DataSourceDTO dto) {
        String url = buildJdbcUrl(dto.getDsType(), dto.getHost(), dto.getPort(), dto.getDatabaseName());
        
        try (Connection conn = DriverManager.getConnection(url, dto.getUsername(), dto.getPassword())) {
            return conn.isValid(5);
        } catch (SQLException e) {
            System.err.println("数据库连接测试失败: " + e.getMessage());
            return false;
        }
    }
    
    /**
     * 测试数据源配置（通过ID）
     */
    public boolean testConnectionById(Long id) {
        return configService.getDataSourceById(id)
            .map(config -> testConnection(toDTO(config)))
            .orElse(false);
    }
    
    /**
     * 获取数据源下的所有表
     */
    public List<TableDTO> getTables(Long dsId) {
        DataSource ds = getOrCreateDataSource(dsId);
        List<TableDTO> tables = new ArrayList<>();
        
        String sql = getShowTablesSql();
        
        try (Connection conn = ds.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                String tableName = rs.getString(1);
                String tableComment = rs.getString(rs.getColumnCount() > 2 ? rs.getColumnCount() : 2);
                tables.add(new TableDTO(tableName, tableComment));
            }
        } catch (SQLException e) {
            System.err.println("获取表列表失败: " + e.getMessage());
            throw new RuntimeException("获取表列表失败: " + e.getMessage(), e);
        }
        
        return tables;
    }
    
    /**
     * 获取表的所有列信息
     */
    public List<ColumnDTO> getColumns(Long dsId, String tableName) {
        DataSource ds = getOrCreateDataSource(dsId);
        List<ColumnDTO> columns = new ArrayList<>();
        
        // MySQL 使用 SHOW FULL COLUMNS
        String sql = "SHOW FULL COLUMNS FROM `" + tableName + "`";
        
        try (Connection conn = ds.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                ColumnDTO col = new ColumnDTO();
                col.setColumnName(rs.getString("Field"));
                col.setColumnType(rs.getString("Type"));
                col.setColumnComment(rs.getString("Comment"));
                col.setIsNullable(rs.getString("Null"));
                col.setColumnKey(rs.getString("Key"));
                col.setExtra(rs.getString("Extra"));
                columns.add(col);
            }
        } catch (SQLException e) {
            System.err.println("获取列信息失败: " + e.getMessage());
            throw new RuntimeException("获取列信息失败: " + e.getMessage(), e);
        }
        
        return columns;
    }
    
    /**
     * 获取或创建数据源
     */
    public DataSource getOrCreateDataSource(Long dsId) {
        return dataSourceCache.computeIfAbsent(dsId, id -> {
            DataSourceConfig config = configService.getDataSourceById(id)
                .orElseThrow(() -> new RuntimeException("数据源不存在: " + id));
            return createDataSource(config);
        });
    }
    
    /**
     * 创建 DataSource
     */
    private DataSource createDataSource(DataSourceConfig config) {
        String url = buildJdbcUrl(config.getDsType(), config.getHost(), 
                                   config.getPort(), config.getDatabaseName());
        
        // 使用 HikariCP 创建连接池
        com.zaxxer.hikari.HikariConfig hikariConfig = new com.zaxxer.hikari.HikariConfig();
        hikariConfig.setJdbcUrl(url);
        hikariConfig.setUsername(config.getUsername());
        hikariConfig.setPassword(config.getPassword());
        hikariConfig.setDriverClassName(getDriverClassName(config.getDsType()));
        hikariConfig.setMaximumPoolSize(5);
        hikariConfig.setMinimumIdle(1);
        hikariConfig.setConnectionTimeout(30000);
        hikariConfig.setIdleTimeout(600000);
        
        return new com.zaxxer.hikari.HikariDataSource(hikariConfig);
    }
    
    /**
     * 构建 JDBC URL
     */
    private String buildJdbcUrl(String dsType, String host, Integer port, String database) {
        if (dsType == null) dsType = "mysql";
        
        switch (dsType.toLowerCase()) {
            case "mysql":
                return String.format("jdbc:mysql://%s:%d/%s?useSSL=false&serverTimezone=UTC&allowPublicKeyRetrieval=true",
                    host, port != null ? port : 3306, database);
            case "postgresql":
                return String.format("jdbc:postgresql://%s:%d/%s",
                    host, port != null ? port : 5432, database);
            case "oracle":
                return String.format("jdbc:oracle:thin:@%s:%d:%s",
                    host, port != null ? port : 1521, database);
            default:
                throw new RuntimeException("不支持的数据源类型: " + dsType);
        }
    }
    
    /**
     * 获取驱动类名
     */
    private String getDriverClassName(String dsType) {
        if (dsType == null) dsType = "mysql";
        
        switch (dsType.toLowerCase()) {
            case "mysql":
                return "com.mysql.cj.jdbc.Driver";
            case "postgresql":
                return "org.postgresql.Driver";
            case "oracle":
                return "oracle.jdbc.OracleDriver";
            default:
                throw new RuntimeException("不支持的数据源类型: " + dsType);
        }
    }
    
    /**
     * 获取 SHOW TABLES SQL
     */
    private String getShowTablesSql() {
        // 默认 MySQL
        return "SHOW TABLE STATUS";
    }
    
    /**
     * 将 Entity 转换为 DTO
     */
    private DataSourceDTO toDTO(DataSourceConfig config) {
        DataSourceDTO dto = new DataSourceDTO();
        dto.setId(config.getId());
        dto.setDsKey(config.getDsKey());
        dto.setDsName(config.getDsName());
        dto.setDsType(config.getDsType());
        dto.setHost(config.getHost());
        dto.setPort(config.getPort());
        dto.setDatabaseName(config.getDatabaseName());
        dto.setUsername(config.getUsername());
        dto.setPassword(config.getPassword());
        dto.setConnectionInfo(config.getConnectionInfo());
        return dto;
    }
    
    /**
     * 清除数据源缓存
     */
    public void clearCache(Long dsId) {
        DataSource ds = dataSourceCache.remove(dsId);
        if (ds != null && ds instanceof com.zaxxer.hikari.HikariDataSource) {
            ((com.zaxxer.hikari.HikariDataSource) ds).close();
        }
    }
}
