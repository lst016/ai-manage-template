package com.aimanage.dto;

import java.util.List;

/**
 * AI 生成的页面配置响应
 */
public class GeneratedConfigDTO {
    
    private String pageKey;
    private String pageName;
    private String datasourceKey;
    private String tableName;
    private List<ColumnConfigDTO> tableColumns;
    private List<SearchColumnConfig> searchColumns;
    private FeatureConfig features;
    
    // Getter and Setter
    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }
    
    public String getPageName() { return pageName; }
    public void setPageName(String pageName) { this.pageName = pageName; }
    
    public String getDatasourceKey() { return datasourceKey; }
    public void setDatasourceKey(String datasourceKey) { this.datasourceKey = datasourceKey; }
    
    public String getTableName() { return tableName; }
    public void setTableName(String tableName) { this.tableName = tableName; }
    
    public List<ColumnConfigDTO> getTableColumns() { return tableColumns; }
    public void setTableColumns(List<ColumnConfigDTO> tableColumns) { this.tableColumns = tableColumns; }
    
    public List<SearchColumnConfig> getSearchColumns() { return searchColumns; }
    public void setSearchColumns(List<SearchColumnConfig> searchColumns) { this.searchColumns = searchColumns; }
    
    public FeatureConfig getFeatures() { return features; }
    public void setFeatures(FeatureConfig features) { this.features = features; }
    
    // Builder
    public static GeneratedConfigDTOBuilder builder() {
        return new GeneratedConfigDTOBuilder();
    }
    
    public static class GeneratedConfigDTOBuilder {
        private String pageKey;
        private String pageName;
        private String datasourceKey;
        private String tableName;
        private List<ColumnConfigDTO> tableColumns;
        private List<SearchColumnConfig> searchColumns;
        private FeatureConfig features;
        
        public GeneratedConfigDTOBuilder pageKey(String pageKey) { this.pageKey = pageKey; return this; }
        public GeneratedConfigDTOBuilder pageName(String pageName) { this.pageName = pageName; return this; }
        public GeneratedConfigDTOBuilder datasourceKey(String datasourceKey) { this.datasourceKey = datasourceKey; return this; }
        public GeneratedConfigDTOBuilder tableName(String tableName) { this.tableName = tableName; return this; }
        public GeneratedConfigDTOBuilder tableColumns(List<ColumnConfigDTO> tableColumns) { this.tableColumns = tableColumns; return this; }
        public GeneratedConfigDTOBuilder searchColumns(List<SearchColumnConfig> searchColumns) { this.searchColumns = searchColumns; return this; }
        public GeneratedConfigDTOBuilder features(FeatureConfig features) { this.features = features; return this; }
        
        public GeneratedConfigDTO build() {
            GeneratedConfigDTO dto = new GeneratedConfigDTO();
            dto.pageKey = this.pageKey;
            dto.pageName = this.pageName;
            dto.datasourceKey = this.datasourceKey;
            dto.tableName = this.tableName;
            dto.tableColumns = this.tableColumns;
            dto.searchColumns = this.searchColumns;
            dto.features = this.features;
            return dto;
        }
    }
    
    /**
     * 表格列配置
     */
    public static class ColumnConfigDTO {
        private String field;
        private String title;
        private String type;
        private Integer width;
        private String align;
        private Boolean sortable;
        private Boolean resizable;
        private Boolean required;
        private Integer maxLength;
        private List<EnumOption> enums;
        
        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        
        public Integer getWidth() { return width; }
        public void setWidth(Integer width) { this.width = width; }
        
        public String getAlign() { return align; }
        public void setAlign(String align) { this.align = align; }
        
        public Boolean getSortable() { return sortable; }
        public void setSortable(Boolean sortable) { this.sortable = sortable; }
        
        public Boolean getResizable() { return resizable; }
        public void setResizable(Boolean resizable) { this.resizable = resizable; }
        
        public Boolean getRequired() { return required; }
        public void setRequired(Boolean required) { this.required = required; }
        
        public Integer getMaxLength() { return maxLength; }
        public void setMaxLength(Integer maxLength) { this.maxLength = maxLength; }
        
        public List<EnumOption> getEnums() { return enums; }
        public void setEnums(List<EnumOption> enums) { this.enums = enums; }
        
        public static ColumnConfigDTOBuilder builder() {
            return new ColumnConfigDTOBuilder();
        }
        
        public static class ColumnConfigDTOBuilder {
            private String field;
            private String title;
            private String type;
            private Integer width = 100;
            private String align;
            private Boolean sortable = true;
            private Boolean resizable = true;
            private Boolean required;
            private Integer maxLength;
            private List<EnumOption> enums;
            
            public ColumnConfigDTOBuilder field(String field) { this.field = field; return this; }
            public ColumnConfigDTOBuilder title(String title) { this.title = title; return this; }
            public ColumnConfigDTOBuilder type(String type) { this.type = type; return this; }
            public ColumnConfigDTOBuilder width(Integer width) { this.width = width; return this; }
            public ColumnConfigDTOBuilder align(String align) { this.align = align; return this; }
            public ColumnConfigDTOBuilder sortable(Boolean sortable) { this.sortable = sortable; return this; }
            public ColumnConfigDTOBuilder resizable(Boolean resizable) { this.resizable = resizable; return this; }
            public ColumnConfigDTOBuilder required(Boolean required) { this.required = required; return this; }
            public ColumnConfigDTOBuilder maxLength(Integer maxLength) { this.maxLength = maxLength; return this; }
            public ColumnConfigDTOBuilder enums(List<EnumOption> enums) { this.enums = enums; return this; }
            
            public ColumnConfigDTO build() {
                ColumnConfigDTO dto = new ColumnConfigDTO();
                dto.field = this.field;
                dto.title = this.title;
                dto.type = this.type;
                dto.width = this.width;
                dto.align = this.align;
                dto.sortable = this.sortable;
                dto.resizable = this.resizable;
                dto.required = this.required;
                dto.maxLength = this.maxLength;
                dto.enums = this.enums;
                return dto;
            }
        }
    }
    
    /**
     * 枚举选项配置
     */
    public static class EnumOption {
        private String label;
        private Object value;
        private String color;
        
        public EnumOption() {}
        
        public EnumOption(String label, Object value, String color) {
            this.label = label;
            this.value = value;
            this.color = color;
        }
        
        public String getLabel() { return label; }
        public void setLabel(String label) { this.label = label; }
        
        public Object getValue() { return value; }
        public void setValue(Object value) { this.value = value; }
        
        public String getColor() { return color; }
        public void setColor(String color) { this.color = color; }
        
        public static EnumOptionBuilder builder() {
            return new EnumOptionBuilder();
        }
        
        public static class EnumOptionBuilder {
            private String label;
            private Object value;
            private String color;
            
            public EnumOptionBuilder label(String label) { this.label = label; return this; }
            public EnumOptionBuilder value(Object value) { this.value = value; return this; }
            public EnumOptionBuilder color(String color) { this.color = color; return this; }
            
            public EnumOption build() {
                return new EnumOption(label, value, color);
            }
        }
    }
    
    /**
     * 搜索列配置
     */
    public static class SearchColumnConfig {
        private String field;
        private String title;
        private String type;
        private String operator;
        
        public SearchColumnConfig() {}
        
        public SearchColumnConfig(String field, String title, String type, String operator) {
            this.field = field;
            this.title = title;
            this.type = type;
            this.operator = operator;
        }
        
        public String getField() { return field; }
        public void setField(String field) { this.field = field; }
        
        public String getTitle() { return title; }
        public void setTitle(String title) { this.title = title; }
        
        public String getType() { return type; }
        public void setType(String type) { this.type = type; }
        
        public String getOperator() { return operator; }
        public void setOperator(String operator) { this.operator = operator; }
        
        public static SearchColumnConfigBuilder builder() {
            return new SearchColumnConfigBuilder();
        }
        
        public static class SearchColumnConfigBuilder {
            private String field;
            private String title;
            private String type;
            private String operator;
            
            public SearchColumnConfigBuilder field(String field) { this.field = field; return this; }
            public SearchColumnConfigBuilder title(String title) { this.title = title; return this; }
            public SearchColumnConfigBuilder type(String type) { this.type = type; return this; }
            public SearchColumnConfigBuilder operator(String operator) { this.operator = operator; return this; }
            
            public SearchColumnConfig build() {
                return new SearchColumnConfig(field, title, type, operator);
            }
        }
    }
    
    /**
     * 功能开关配置
     */
    public static class FeatureConfig {
        private Boolean create;
        private Boolean update;
        private Boolean delete;
        private Boolean export;
        
        public FeatureConfig() {
            this.create = true;
            this.update = true;
            this.delete = true;
            this.export = true;
        }
        
        public Boolean getCreate() { return create; }
        public void setCreate(Boolean create) { this.create = create; }
        
        public Boolean getUpdate() { return update; }
        public void setUpdate(Boolean update) { this.update = update; }
        
        public Boolean getDelete() { return delete; }
        public void setDelete(Boolean delete) { this.delete = delete; }
        
        public Boolean getExport() { return export; }
        public void setExport(Boolean export) { this.export = export; }
        
        public static FeatureConfigBuilder builder() {
            return new FeatureConfigBuilder();
        }
        
        public static class FeatureConfigBuilder {
            private Boolean create = true;
            private Boolean update = true;
            private Boolean delete = true;
            private Boolean export = true;
            
            public FeatureConfigBuilder create(Boolean create) { this.create = create; return this; }
            public FeatureConfigBuilder update(Boolean update) { this.update = update; return this; }
            public FeatureConfigBuilder delete(Boolean delete) { this.delete = delete; return this; }
            public FeatureConfigBuilder export(Boolean export) { this.export = export; return this; }
            
            public FeatureConfig build() {
                FeatureConfig config = new FeatureConfig();
                config.setCreate(this.create);
                config.setUpdate(this.update);
                config.setDelete(this.delete);
                config.setExport(this.export);
                return config;
            }
        }
    }
}
