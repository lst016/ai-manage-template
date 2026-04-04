package com.aimanage.service;

import com.aimanage.dto.NaturalQueryResponse;
import com.aimanage.dto.TableConfigDTO;
import com.aimanage.dto.DynamicQueryRequest;
import com.aimanage.dto.DynamicQueryResponse;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DynamicTableService {

    private final JdbcTemplate jdbcTemplate;
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(DynamicTableService.class);

    public DynamicTableService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    /**
     * 获取所有表
     */
    public List<String> getAllTables() {
        String sql = "SHOW TABLES";
        return jdbcTemplate.queryForList(sql).stream()
                .map(row -> row.values().iterator().next().toString())
                .collect(Collectors.toList());
    }

    /**
     * 获取表配置
     */
    public TableConfigDTO getTableConfig(String tableName) {
        TableConfigDTO config = new TableConfigDTO();
        config.setTableName(tableName);
        
        // 获取列信息
        String columnsSql = "SHOW FULL COLUMNS FROM " + tableName;
        List<Map<String, Object>> columns = jdbcTemplate.queryForList(columnsSql);
        
        List<TableConfigDTO.SearchColumn> searchColumns = new ArrayList<>();
        List<TableConfigDTO.TableColumn> tableColumns = new ArrayList<>();
        
        for (Map<String, Object> col : columns) {
            String field = col.get("Field").toString();
            String type = col.get("Type").toString();
            String comment = col.get("Comment") != null ? col.get("Comment").toString() : field;
            String nullable = col.get("Null").toString();
            
            // 搜索列配置
            TableConfigDTO.SearchColumn searchCol = new TableConfigDTO.SearchColumn();
            searchCol.setTitle(comment);
            searchCol.setField(field);
            searchCol.setType(detectFieldType(type));
            Map<String, Object> attrs = new HashMap<>();
            attrs.put("placeholder", "请输入" + comment);
            searchCol.setAttrs(attrs);
            if ("NO".equals(nullable)) {
                List<Map<String, Object>> rules = new ArrayList<>();
                rules.add(Map.of("required", true, "message", "请输入" + comment));
                searchCol.setRules(rules);
            }
            searchColumns.add(searchCol);
            
            // 表格列配置
            TableConfigDTO.TableColumn tableCol = new TableConfigDTO.TableColumn();
            tableCol.setTitle(comment);
            tableCol.setDataIndex(field);
            tableCol.setDataType(detectFieldType(type));
            tableCol.setWidth(150);
            tableColumns.add(tableCol);
        }
        
        config.setSearchColumns(searchColumns);
        config.setTableColumns(tableColumns);
        
        return config;
    }

    /**
     * 动态查询数据
     */
    public DynamicQueryResponse queryData(DynamicQueryRequest request) {
        String tableName = request.getTableName();
        List<DynamicQueryRequest.SearchCondition> conditions = request.getConditions();
        List<DynamicQueryRequest.OrderCondition> orders = request.getOrders();
        int page = request.getPage() != null ? request.getPage() : 1;
        int pageSize = request.getPageSize() != null ? request.getPageSize() : 25;
        
        // 构建 SQL
        StringBuilder countSql = new StringBuilder("SELECT COUNT(*) FROM ").append(tableName);
        StringBuilder sql = new StringBuilder("SELECT * FROM ").append(tableName);
        List<Object> params = new ArrayList<>();
        
        // WHERE 条件
        if (conditions != null && !conditions.isEmpty()) {
            StringBuilder where = new StringBuilder(" WHERE ");
            for (int i = 0; i < conditions.size(); i++) {
                DynamicQueryRequest.SearchCondition cond = conditions.get(i);
                if (i > 0) where.append(" AND ");
                
                switch (cond.getOperator()) {
                    case "like":
                        where.append(cond.getField()).append(" LIKE ?");
                        params.add("%" + cond.getValue() + "%");
                        break;
                    case "eq":
                    case "=":
                        where.append(cond.getField()).append(" = ?");
                        params.add(cond.getValue());
                        break;
                    case "gt":
                        where.append(cond.getField()).append(" > ?");
                        params.add(cond.getValue());
                        break;
                    case "lt":
                        where.append(cond.getField()).append(" < ?");
                        params.add(cond.getValue());
                        break;
                    case "between":
                        if (cond.getValue() instanceof List) {
                            List<?> range = (List<?>) cond.getValue();
                            where.append(cond.getField()).append(" BETWEEN ? AND ?");
                            params.add(range.get(0));
                            params.add(range.get(1));
                        }
                        break;
                    default:
                        where.append(cond.getField()).append(" = ?");
                        params.add(cond.getValue());
                }
            }
            sql.insert(sql.indexOf("*") + 1, where.toString().replace(" WHERE ", ""));
            countSql.append(where);
        }
        
        // ORDER BY
        if (orders != null && !orders.isEmpty()) {
            sql.append(" ORDER BY ");
            for (int i = 0; i < orders.size(); i++) {
                DynamicQueryRequest.OrderCondition order = orders.get(i);
                if (i > 0) sql.append(", ");
                sql.append(order.getField()).append(" ").append(order.getSort() != null ? order.getSort() : "ASC");
            }
        }
        
        // 分页
        int offset = (page - 1) * pageSize;
        sql.append(" LIMIT ").append(pageSize).append(" OFFSET ").append(offset);
        
        log.info("Query SQL: {} params: {}", sql, params);
        log.info("Count SQL: {} params: {}", countSql, params);
        
        // 执行计数查询
        int total = jdbcTemplate.queryForObject(countSql.toString(), params.toArray(), Integer.class);
        
        // 执行数据查询
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql.toString(), params.toArray());
        
        DynamicQueryResponse response = new DynamicQueryResponse();
        response.setData(rows);
        response.setTotal(total);
        response.setSuccess(true);
        
        return response;
    }

    /**
     * 根据 SQL 类型推断前端组件类型
     */
    private String detectFieldType(String sqlType) {
        String type = sqlType.toLowerCase();
        if (type.contains("int") || type.contains("bigint") || type.contains("decimal") || type.contains("double") || type.contains("float")) {
            return "number";
        } else if (type.contains("date") || type.contains("time")) {
            return "dateTime";
        } else if (type.contains("text") || type.contains("varchar")) {
            return "input";
        } else if (type.contains("enum") || type.contains("set")) {
            return "select";
        } else if (type.contains("tinyint") && type.contains("1")) {
            return "switch";
        }
        return "input";
    }
}
