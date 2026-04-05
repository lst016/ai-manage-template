package com.aimanage.crud.dto;

import java.util.List;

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

    public static class QueryCondition {
        private String field;
        private String operator;
        private Object value;

        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        public String getOperator() { return operator; }
        public void setOperator(String operator) { this.operator = operator; }
        public Object getValue() { return value; }
        public void setValue(Object value) { this.value = value; }
    }

    public static class OrderClause {
        private String field;
        private String direction;

        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        public String getDirection() { return direction; }
        public void setDirection(String direction) { this.direction = direction; }
    }
}
