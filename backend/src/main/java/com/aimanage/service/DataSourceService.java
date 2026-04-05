package com.aimanage.service;

import com.aimanage.dto.ColumnDTO;
import com.aimanage.dto.DataSourceDTO;
import com.aimanage.dto.TableDTO;
import com.aimanage.entity.DataSourceConfig;
import org.springframework.stereotype.Service;

import javax.sql.DataSource;
import org.springframework.boot.jdbc.DataSourceBuilder;
import java.sql.*;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class DataSourceService {
    
    // 缓存动态数据源
    // 缓存动态数据源 (注意: Spring Boot 内置 HikariCP)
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
        DataSourceConfig config = configService.getDataSourceById(dsId)
            .orElseThrow(() -> new RuntimeException("数据源不存在: " + dsId));
        DataSource ds = getOrCreateDataSource(dsId);
        List<TableDTO> tables = new ArrayList<>();
        
        String sql = getShowTablesSql(config.getDsType());
        
        try (Connection conn = ds.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                String tableName = rs.getString(1);
                String tableComment = "";
                // 尝试获取备注信息（不同数据库结构不同）
                try {
                    ResultSetMetaData metaData = rs.getMetaData();
                    int columnCount = metaData.getColumnCount();
                    if (columnCount > 1) {
                        tableComment = rs.getString(2) != null ? rs.getString(2) : "";
                    }
                } catch (Exception ignored) {}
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
        DataSourceConfig config = configService.getDataSourceById(dsId)
            .orElseThrow(() -> new RuntimeException("数据源不存在: " + dsId));
        DataSource ds = getOrCreateDataSource(dsId);
        List<ColumnDTO> columns = new ArrayList<>();
        
        String sql = getShowColumnsSql(config.getDsType(), tableName);
        String dsType = config.getDsType();
        
        try (Connection conn = ds.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            
            while (rs.next()) {
                ColumnDTO col = new ColumnDTO();
                
                if ("mysql".equalsIgnoreCase(dsType)) {
                    col.setColumnName(rs.getString("Field"));
                    col.setColumnType(rs.getString("Type"));
                    col.setColumnComment(rs.getString("Comment") != null ? rs.getString("Comment") : "");
                    col.setIsNullable(rs.getString("Null"));
                    col.setColumnKey(rs.getString("Key"));
                    col.setExtra(rs.getString("Extra"));
                } else if ("postgresql".equalsIgnoreCase(dsType)) {
                    col.setColumnName(rs.getString("column_name"));
                    col.setColumnType(rs.getString("data_type"));
                    col.setColumnComment(rs.getString("comment") != null ? rs.getString("comment") : "");
                    col.setIsNullable(rs.getString("is_nullable"));
                    col.setColumnDefault(rs.getString("column_default"));
                } else if ("sqlserver".equalsIgnoreCase(dsType)) {
                    col.setColumnName(rs.getString("COLUMN_NAME"));
                    col.setColumnType(rs.getString("DATA_TYPE"));
                    col.setColumnComment(rs.getString("comment") != null ? rs.getString("comment") : "");
                    col.setIsNullable(rs.getString("IS_NULLABLE"));
                    col.setColumnDefault(rs.getString("COLUMN_DEFAULT"));
                } else {
                    // Fallback to MySQL format
                    col.setColumnName(rs.getString("Field"));
                    col.setColumnType(rs.getString("Type"));
                    col.setColumnComment(rs.getString("Comment") != null ? rs.getString("Comment") : "");
                    col.setIsNullable(rs.getString("Null"));
                    col.setColumnKey(rs.getString("Key"));
                    col.setExtra(rs.getString("Extra"));
                }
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
        
        // 使用 Spring Boot 的 DataSourceBuilder 创建连接池
        return DataSourceBuilder.create()
            .url(url)
            .username(config.getUsername())
            .password(config.getPassword())
            .driverClassName(getDriverClassName(config.getDsType()))
            .type(org.apache.commons.dbcp2.BasicDataSource.class)
            .build();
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
            case "sqlserver":
                return String.format("jdbc:sqlserver://%s:%d;databaseName=%s",
                    host, port != null ? port : 1433, database);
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
            case "sqlserver":
                return "com.microsoft.sqlserver.jdbc.SQLServerDriver";
            case "oracle":
                return "oracle.jdbc.OracleDriver";
            default:
                throw new RuntimeException("不支持的数据源类型: " + dsType);
        }
    }
    
    /**
     * 获取 SHOW TABLES SQL (根据数据库类型)
     */
    private String getShowTablesSql(String dsType) {
        if (dsType == null) dsType = "mysql";
        
        switch (dsType.toLowerCase()) {
            case "mysql":
                return "SHOW TABLE STATUS";
            case "postgresql":
                return "SELECT tablename FROM pg_tables WHERE schemaname = 'public'";
            case "sqlserver":
                return "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE = 'BASE TABLE'";
            default:
                return "SHOW TABLE STATUS";
        }
    }
    
    /**
     * 获取表列信息的 SQL (根据数据库类型)
     */
    private String getShowColumnsSql(String dsType, String tableName) {
        if (dsType == null) dsType = "mysql";
        
        switch (dsType.toLowerCase()) {
            case "mysql":
                return "SHOW FULL COLUMNS FROM `" + tableName + "`";
            case "postgresql":
                return "SELECT column_name, data_type, is_nullable, column_default, col_description((table_schema || '.' || table_name)::regclass, ordinal_position) as comment " +
                       "FROM information_schema.columns WHERE table_name = '" + tableName + "'";
            case "sqlserver":
                return "SELECT COLUMN_NAME, DATA_TYPE, IS_NULLABLE, COLUMN_DEFAULT, COL_DESCRIPTION(OBJECT_ID('" + tableName + "'), ORDINAL_POSITION) as comment " +
                       "FROM INFORMATION_SCHEMA.COLUMNS WHERE TABLE_NAME = '" + tableName + "'";
            default:
                return "SHOW FULL COLUMNS FROM `" + tableName + "`";
        }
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
        if (ds != null && ds instanceof AutoCloseable) {
            try {
                ((AutoCloseable) ds).close();
            } catch (Exception ignored) {}
        }
    }
}
