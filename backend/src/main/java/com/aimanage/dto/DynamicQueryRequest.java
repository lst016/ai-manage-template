package com.aimanage.dto;

import java.util.ArrayList;
import java.util.List;

public class DynamicQueryRequest {
    private String tableName;
    private List<SearchCondition> conditions = new ArrayList<>();
    private List<OrderCondition> orders = new ArrayList<>();
    private Integer page = 1;
    private Integer pageSize = 25;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public List<SearchCondition> getConditions() { return conditions; }
    public void setConditions(List<SearchCondition> conditions) { this.conditions = conditions; }
    public List<OrderCondition> getOrders() { return orders; }
    public void setOrders(List<OrderCondition> orders) { this.orders = orders; }
    public Integer getPage() { return page; }
    public void setPage(Integer page) { this.page = page; }
    public Integer getPageSize() { return pageSize; }
    public void setPageSize(Integer pageSize) { this.pageSize = pageSize; }

    public static class SearchCondition {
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

    public static class OrderCondition {
        private String field;
        private String sort;

        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        public String getSort() { return sort; }
        public void setSort(String sort) { this.sort = sort; }
    }

    public static class JoinConfig {
        private String type;      // LEFT, RIGHT, INNER
        private String table;     // 关联表名
        private String on;        // ON 条件，如 "a.id = b.user_id"

        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public String getTable() { return table; }
        public void setTable(String table) { this.table = table; }
        public String getOn() { return on; }
        public void setOn(String on) { this.on = on; }
    }

    private List<JoinConfig> joins;

    public List<JoinConfig> getJoins() { return joins; }
    public void setJoins(List<JoinConfig> joins) { this.joins = joins; }
}
