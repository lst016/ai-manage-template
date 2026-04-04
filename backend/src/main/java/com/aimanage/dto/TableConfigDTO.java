package com.aimanage.dto;

public class TableConfigDTO {
    private String tableName;
    private java.util.List<SearchColumn> searchColumns;
    private java.util.List<TableColumn> tableColumns;

    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    public java.util.List<SearchColumn> getSearchColumns() { return searchColumns; }
    public void setSearchColumns(java.util.List<SearchColumn> searchColumns) { this.searchColumns = searchColumns; }
    public java.util.List<TableColumn> getTableColumns() { return tableColumns; }
    public void setTableColumns(java.util.List<TableColumn> tableColumns) { this.tableColumns = tableColumns; }

    public static class SearchColumn {
        private String title;
        private String field;
        private String type;
        private java.util.Map<String, Object> attrs;
        private java.util.List<java.util.Map<String, Object>> rules;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        public java.util.Map<String, Object> getAttrs() { return attrs; }
        public void setAttrs(java.util.Map<String, Object> attrs) { this.attrs = attrs; }
        public java.util.List<java.util.Map<String, Object>> getRules() { return rules; }
        public void setRules(java.util.List<java.util.Map<String, Object>> rules) { this.rules = rules; }
    }

    public static class TableColumn {
        private String title;
        private String dataIndex;
        private String dataType;
        private Integer width;
        private String render;

        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        public String getDataIndex() { return dataIndex; }
        public void setDataIndex(String dataIndex) { this.dataIndex = dataIndex; }
        public String getDataType() { return dataType; }
        public void setDataType(String dataType) { this.dataType = dataType; }
        public Integer getWidth() { return width; }
        public void setWidth(Integer width) { this.width = width; }
        public String getRender() { return render; }
        public void setRender(String render) { this.render = render; }
    }
}
