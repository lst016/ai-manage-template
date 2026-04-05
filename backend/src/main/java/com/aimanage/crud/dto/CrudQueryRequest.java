package com.aimanage.crud.dto;

import java.util.List;

/**
 * CRUD 查询请求
 */
public class CrudQueryRequest {
    private String tableName;
    private List<String> columns;
    private List<QueryCondition> conditions;
    private List<OrderClause> orders;
    private Integer page;
    private Integer pageSize;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public List<String> getColumns() { return columns; }
    public void setColumns(List<String> columns) { this.columns = columns; }
    public List<QueryCondition> getConditions() { return conditions; }
    public void setConditions(List<QueryCondition> conditions) { this.conditions = conditions; }
    public List<OrderClause> getOrders() { return orders; }
    public void setOrders(List<OrderClause> orders) { this.orders = orders; }
    public Integer getPage() { return page; }
    public void setPage(Integer page) { this.page = page; }
    public Integer getPageSize() { return pageSize; }
    public void setPageSize(Integer pageSize) { this.pageSize = pageSize; }

    /**
     * 查询操作符枚举
     */
    public enum QueryOperator {
        EQ("="),           // 等于
        NE("!="),          // 不等于
        GT(">"),           // 大于
        GE(">="),          // 大于等于
        LT("<"),           // 小于
        LE("<="),          // 小于等于
        LIKE("LIKE"),      // 模糊匹配
        NOT_LIKE("NOT LIKE"), // 不匹配
        IN("IN"),          // IN 查询
        NOT_IN("NOT IN"),  // NOT IN
        BETWEEN("BETWEEN"), // 范围
        DATE_RANGE("DATE_RANGE"), // 日期范围
        IS_NULL("IS NULL"),    // 为空
        IS_NOT_NULL("IS NOT NULL"); // 不为空

        private final String sql;

        QueryOperator(String sql) {
            this.sql = sql;
        }

        public String getSql() {
            return sql;
        }
    }

    /**
     * 查询条件
     */
    public static class QueryCondition {
        private String field;
        private String operator;  // 操作符字符串 (eq, like, between 等)
        private Object value;
        private Object value2;    // 用于 BETWEEN 的第二个值

        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        public String getOperator() { return operator; }
        public void setOperator(String operator) { this.operator = operator; }
        public Object getValue() { return value; }
        public void setValue(Object value) { this.value = value; }
        public Object getValue2() { return value2; }
        public void setValue2(Object value2) { this.value2 = value2; }

        /**
         * 获取操作符枚举
         */
        public QueryOperator getOperatorEnum() {
            if (operator == null) {
                return QueryOperator.EQ;
            }
            try {
                return QueryOperator.valueOf(operator.toUpperCase());
            } catch (IllegalArgumentException e) {
                return QueryOperator.EQ;
            }
        }
    }

    /**
     * 排序子句
     */
    public static class OrderClause {
        private String field;
        private String direction;

        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        public String getDirection() { return direction; }
        public void setDirection(String direction) { this.direction = direction; }
    }
}
