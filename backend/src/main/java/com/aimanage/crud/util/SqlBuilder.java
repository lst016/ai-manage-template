package com.aimanage.crud.util;

import com.aimanage.crud.dto.CrudQueryRequest;
import com.aimanage.crud.dto.CrudQueryRequest.QueryCondition;
import com.aimanage.crud.dto.CrudQueryRequest.QueryOperator;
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
    public Map<String, Object> buildWhere(List<QueryCondition> conditions) {
        Map<String, Object> result = new HashMap<>();
        if (conditions == null || conditions.isEmpty()) {
            result.put("sql", "");
            result.put("params", new ArrayList<>());
            return result;
        }

        List<String> clauses = new ArrayList<>();
        List<Object> params = new ArrayList<>();

        for (QueryCondition condition : conditions) {
            String clause = buildConditionClause(condition, params);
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
    private String buildConditionClause(QueryCondition condition, List<Object> params) {
        String field = condition.getField();
        String operator = condition.getOperator();
        Object value = condition.getValue();
        Object value2 = condition.getValue2();

        // 解析操作符枚举
        QueryOperator opEnum;
        if (operator == null) {
            opEnum = QueryOperator.EQ;
        } else {
            try {
                opEnum = QueryOperator.valueOf(operator.toUpperCase());
            } catch (IllegalArgumentException e) {
                opEnum = QueryOperator.EQ;
            }
        }

        switch (opEnum) {
            case EQ:
                params.add(value);
                return field + " = ?";
            case NE:
                params.add(value);
                return field + " != ?";
            case GT:
                params.add(value);
                return field + " > ?";
            case GE:
                params.add(value);
                return field + " >= ?";
            case LT:
                params.add(value);
                return field + " < ?";
            case LE:
                params.add(value);
                return field + " <= ?";
            case LIKE:
                params.add("%" + value + "%");
                return field + " LIKE ?";
            case NOT_LIKE:
                params.add("%" + value + "%");
                return field + " NOT LIKE ?";
            case IN:
                return buildInClause(field, value, params, false);
            case NOT_IN:
                return buildInClause(field, value, params, true);
            case BETWEEN:
                return buildBetweenClause(field, value, value2, params);
            case DATE_RANGE:
                return buildDateRangeClause(field, value, params);
            case IS_NULL:
                return field + " IS NULL";
            case IS_NOT_NULL:
                return field + " IS NOT NULL";
            default:
                params.add(value);
                return field + " = ?";
        }
    }

    /**
     * BETWEEN 条件处理
     * 支持两种格式：
     * 1. 使用 value (List) 传入 [begin, end]
     * 2. 使用 value 和 value2 分别传入 begin 和 end
     */
    private String buildBetweenClause(String field, Object value, Object value2, List<Object> params) {
        if (value instanceof List) {
            List<?> list = (List<?>) value;
            if (list.size() >= 2) {
                params.add(list.get(0));
                params.add(list.get(1));
                return field + " BETWEEN ? AND ?";
            }
        } else if (value != null && value2 != null) {
            params.add(value);
            params.add(value2);
            return field + " BETWEEN ? AND ?";
        }
        return null;
    }

    /**
     * IN / NOT IN 条件处理
     */
    private String buildInClause(String field, Object value, List<Object> params, boolean negate) {
        if (value instanceof List) {
            List<?> list = (List<?>) value;
            if (!list.isEmpty()) {
                String placeholders = String.join(", ", Collections.nCopies(list.size(), "?"));
                params.addAll(list);
                String keyword = negate ? "NOT IN" : "IN";
                return field + " " + keyword + " (" + placeholders + ")";
            }
        } else if (value instanceof Collection) {
            Collection<?> coll = (Collection<?>) value;
            if (!coll.isEmpty()) {
                String placeholders = String.join(", ", Collections.nCopies(coll.size(), "?"));
                params.addAll(coll);
                String keyword = negate ? "NOT IN" : "IN";
                return field + " " + keyword + " (" + placeholders + ")";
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
