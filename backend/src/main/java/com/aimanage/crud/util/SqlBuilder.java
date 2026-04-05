package com.aimanage.crud.util;

import com.aimanage.crud.dto.CrudQueryRequest;
import org.springframework.stereotype.Component;

import java.util.*;

@Component
public class SqlBuilder {

    /**
     * 构建 SELECT 语句
     */
    public String buildSelect(String tableName, List<String> columns) {
        String cols = (columns == null || columns.isEmpty()) ? "*" : String.join(", ", columns);
        return "SELECT " + cols + " FROM " + tableName;
    }

    /**
     * 构建 WHERE 条件
     * @return Map: { sql: "WHERE ...", params: [...] }
     */
    public Map<String, Object> buildWhere(List<CrudQueryRequest.QueryCondition> conditions) {
        Map<String, Object> result = new HashMap<>();
        if (conditions == null || conditions.isEmpty()) {
            result.put("sql", "");
            result.put("params", new ArrayList<>());
            return result;
        }

        List<String> clauses = new ArrayList<>();
        List<Object> params = new ArrayList<>();

        for (CrudQueryRequest.QueryCondition condition : conditions) {
            String field = condition.getField();
            String operator = condition.getOperator();
            Object value = condition.getValue();

            String clause = buildConditionClause(field, operator, value, params);
            if (clause != null) {
                clauses.add(clause);
            }
        }

        String sql = clauses.isEmpty() ? "" : " WHERE " + String.join(" AND ", clauses);
        result.put("sql", sql);
        result.put("params", params);
        return result;
    }

    /**
     * 构建单个条件子句
     */
    private String buildConditionClause(String field, String operator, Object value, List<Object> params) {
        if (operator == null) operator = "eq";
        
        switch (operator) {
            case "eq":
                params.add(value);
                return field + " = ?";
            case "ne":
                params.add(value);
                return field + " != ?";
            case "gt":
                params.add(value);
                return field + " > ?";
            case "lt":
                params.add(value);
                return field + " < ?";
            case "gte":
                params.add(value);
                return field + " >= ?";
            case "lte":
                params.add(value);
                return field + " <= ?";
            case "like":
                params.add("%" + value + "%");
                return field + " LIKE ?";
            case "between":
                return buildBetweenClause(field, value, params);
            case "in":
                return buildInClause(field, value, params);
            case "dateRange":
                return buildDateRangeClause(field, value, params);
            default:
                params.add(value);
                return field + " = ?";
        }
    }

    /**
     * BETWEEN 条件处理
     */
    private String buildBetweenClause(String field, Object value, List<Object> params) {
        if (value instanceof List) {
            List<?> list = (List<?>) value;
            if (list.size() >= 2) {
                params.add(list.get(0));
                params.add(list.get(1));
                return field + " BETWEEN ? AND ?";
            }
        }
        return null;
    }

    /**
     * IN 条件处理
     */
    private String buildInClause(String field, Object value, List<Object> params) {
        if (value instanceof List) {
            List<?> list = (List<?>) value;
            if (!list.isEmpty()) {
                String placeholders = String.join(", ", Collections.nCopies(list.size(), "?"));
                params.addAll(list);
                return field + " IN (" + placeholders + ")";
            }
        }
        return null;
    }

    /**
     * 日期范围条件处理
     * value 格式: { begin: "2024-01-01", end: "2024-12-31" }
     */
    @SuppressWarnings("unchecked")
    private String buildDateRangeClause(String field, Object value, List<Object> params) {
        if (value instanceof Map) {
            Map<String, Object> range = (Map<String, Object>) value;
            Object begin = range.get("begin");
            Object end = range.get("end");
            
            List<String> clauses = new ArrayList<>();
            
            if (begin != null) {
                String beginStr = begin.toString();
                if (beginStr.length() == 10) {
                    beginStr += " 00:00:00";
                }
                params.add(beginStr);
                clauses.add(field + " >= ?");
            }
            
            if (end != null) {
                String endStr = end.toString();
                if (endStr.length() == 10) {
                    endStr += " 23:59:59";
                }
                params.add(endStr);
                clauses.add(field + " <= ?");
            }
            
            return String.join(" AND ", clauses);
        }
        return null;
    }

    /**
     * 构建 ORDER BY 子句
     */
    public String buildOrderBy(List<CrudQueryRequest.OrderClause> orders) {
        if (orders == null || orders.isEmpty()) {
            return "";
        }

        List<String> clauses = new ArrayList<>();
        for (CrudQueryRequest.OrderClause order : orders) {
            String direction = "desc".equalsIgnoreCase(order.getDirection()) ? "DESC" : "ASC";
            clauses.add(order.getField() + " " + direction);
        }
        return " ORDER BY " + String.join(", ", clauses);
    }

    /**
     * 构建分页 LIMIT
     */
    public String buildLimit(Integer page, Integer pageSize) {
        if (page == null || pageSize == null) {
            return "";
        }
        int offset = (page - 1) * pageSize;
        return " LIMIT " + offset + ", " + pageSize;
    }

    /**
     * 构建 INSERT 语句
     */
    public Map<String, Object> buildInsert(String tableName, Map<String, Object> data) {
        Map<String, Object> result = new HashMap<>();
        
        if (data == null || data.isEmpty()) {
            result.put("sql", "");
            result.put("params", new ArrayList<>());
            return result;
        }

        List<String> columns = new ArrayList<>(data.keySet());
        List<Object> values = new ArrayList<>(data.values());
        String placeholders = String.join(", ", Collections.nCopies(columns.size(), "?"));
        
        String sql = "INSERT INTO " + tableName + " (" + String.join(", ", columns) + ") VALUES (" + placeholders + ")";
        
        result.put("sql", sql);
        result.put("params", values);
        return result;
    }

    /**
     * 构建 UPDATE 语句
     */
    public Map<String, Object> buildUpdate(String tableName, Map<String, Object> data, String whereSql, List<Object> whereParams) {
        Map<String, Object> result = new HashMap<>();
        
        if (data == null || data.isEmpty()) {
            result.put("sql", "");
            result.put("params", new ArrayList<>());
            return result;
        }

        List<String> setClauses = new ArrayList<>();
        List<Object> params = new ArrayList<>();
        
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            setClauses.add(entry.getKey() + " = ?");
            params.add(entry.getValue());
        }
        
        String sql = "UPDATE " + tableName + " SET " + String.join(", ", setClauses);
        if (whereSql != null && !whereSql.isEmpty()) {
            sql += whereSql;
            params.addAll(whereParams);
        }
        
        result.put("sql", sql);
        result.put("params", params);
        return result;
    }

    /**
     * 构建 DELETE 语句
     */
    public Map<String, Object> buildDelete(String tableName, String whereSql, List<Object> whereParams) {
        Map<String, Object> result = new HashMap<>();
        
        String sql = "DELETE FROM " + tableName;
        if (whereSql != null && !whereSql.isEmpty()) {
            sql += whereSql;
        }
        
        result.put("sql", sql);
        result.put("params", whereParams);
        return result;
    }
}
