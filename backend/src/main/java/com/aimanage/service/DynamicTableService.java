package com.aimanage.service;

import com.aimanage.dto.AnalyzeRequest;
import com.aimanage.dto.NaturalQueryResponse;
import com.aimanage.dto.TableConfigDTO;
import com.aimanage.dto.DynamicQueryRequest;
import com.aimanage.dto.DynamicQueryResponse;
import com.aimanage.dto.ForeignKeyInfoDTO;
import com.aimanage.security.CurrentUser;
import com.aimanage.security.DataScopeEnum;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.stream.Collectors;

@Service
public class DynamicTableService {

    private final JdbcTemplate jdbcTemplate;
    private final PermissionService permissionService;
    private final DataMaskingService maskingService;
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(DynamicTableService.class);

    public DynamicTableService(JdbcTemplate jdbcTemplate, PermissionService permissionService, DataMaskingService maskingService) {
        this.jdbcTemplate = jdbcTemplate;
        this.permissionService = permissionService;
        this.maskingService = maskingService;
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
            String fieldType = detectFieldType(type, field, comment);
            searchCol.setType(fieldType);
            Map<String, Object> attrs = new HashMap<>();
            
            // 解析注释中的枚举选项，如 "状态：0-禁用，1-正常"
            List<Map<String, Object>> options = parseEnumOptions(comment);
            if (options != null && !options.isEmpty()) {
                attrs.put("options", options);
                searchCol.setType("select");
            } else {
                attrs.put("placeholder", "请输入" + comment);
            }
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
            tableCol.setDataType(detectFieldType(type, field, comment));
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
        // 从 CurrentUser 获取用户ID
        Long userId = CurrentUser.getUserId();
        if (userId == null) {
            userId = 0L; // 系统用户
        }

        // 检查表权限
        if (!permissionService.hasTablePermission(request.getTableName(), userId, "read")) {
            DynamicQueryResponse errorResponse = new DynamicQueryResponse();
            errorResponse.setSuccess(false);
            return errorResponse;
        }

        String tableName = request.getTableName();
        List<DynamicQueryRequest.SearchCondition> conditions = request.getConditions();
        List<DynamicQueryRequest.OrderCondition> orders = request.getOrders();
        int page = request.getPage() != null ? request.getPage() : 1;
        int pageSize = request.getPageSize() != null ? request.getPageSize() : 25;
        
        // 构建 SQL
        StringBuilder countSql = new StringBuilder("SELECT COUNT(*) FROM ").append(tableName);
        StringBuilder sql = new StringBuilder("SELECT * FROM ").append(tableName);
        List<Object> params = new ArrayList<>();

        // 收集所有 WHERE 条件片段
        List<String> whereClauses = new ArrayList<>();

        // 数据范围过滤
        DataScopeEnum dataScope = permissionService.getUserDataScope(userId);
        if (dataScope == DataScopeEnum.SELF) {
            // 仅本人数据
            if (hasColumn(tableName, "user_id")) {
                whereClauses.add("user_id = ?");
                params.add(userId);
            } else if (hasColumn(tableName, "create_by")) {
                whereClauses.add("create_by = ?");
                params.add(userId);
            }
        } else if (dataScope == DataScopeEnum.DEPT) {
            // 本部门数据
            Long deptId = CurrentUser.getDeptId();
            if (deptId != null && hasColumn(tableName, "dept_id")) {
                whereClauses.add("dept_id = ?");
                params.add(deptId);
            }
        } else if (dataScope == DataScopeEnum.DEPT_AND_CHILD) {
            // 本部门及子部门数据
            List<Long> deptIds = permissionService.getUserDeptAndChildIds(userId);
            if (!deptIds.isEmpty() && hasColumn(tableName, "dept_id")) {
                StringBuilder deptIn = new StringBuilder("dept_id IN (");
                for (int i = 0; i < deptIds.size(); i++) {
                    deptIn.append("?");
                    if (i < deptIds.size() - 1) deptIn.append(",");
                    params.add(deptIds.get(i));
                }
                deptIn.append(")");
                whereClauses.add(deptIn.toString());
            }
        }
        // ALL 范围不添加限制

        // 用户自定义查询条件
        if (conditions != null && !conditions.isEmpty()) {
            for (DynamicQueryRequest.SearchCondition cond : conditions) {
                String field = cond.getField();
                String operator = cond.getOperator();
                Object value = cond.getValue();

                String clause;
                switch (operator) {
                    case "like":
                        clause = field + " LIKE ?";
                        params.add("%" + value + "%");
                        break;
                    case "eq":
                    case "=":
                        clause = field + " = ?";
                        params.add(value);
                        break;
                    case "gt":
                        clause = field + " > ?";
                        params.add(value);
                        break;
                    case "lt":
                        clause = field + " < ?";
                        params.add(value);
                        break;
                    case "between":
                        if (value instanceof List) {
                            List<?> range = (List<?>) value;
                            clause = field + " BETWEEN ? AND ?";
                            params.add(range.get(0));
                            params.add(range.get(1));
                        } else {
                            clause = field + " = ?";
                            params.add(value);
                        }
                        break;
                    default:
                        clause = field + " = ?";
                        params.add(value);
                }
                whereClauses.add(clause);
            }
        }

        // 构建最终 WHERE 子句
        if (!whereClauses.isEmpty()) {
            String whereStr = " WHERE " + String.join(" AND ", whereClauses);
            sql.append(whereStr);
            countSql.append(whereStr);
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
        Object[] paramsArray = params.toArray();
        int total = jdbcTemplate.queryForObject(countSql.toString(), paramsArray, Integer.class);

        // 执行数据查询
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql.toString(), paramsArray);

        // 对敏感字段进行脱敏
        if (userId != null && userId > 0) {
            rows = maskSensitiveFields(tableName, userId, rows);
        }

        DynamicQueryResponse response = new DynamicQueryResponse();
        response.setData(rows);
        response.setTotal(total);
        response.setSuccess(true);

        return response;
    }

    /**
     * 检查表是否存在指定列
     */
    private boolean hasColumn(String tableName, String columnName) {
        try {
            String sql = "SELECT COUNT(*) FROM information_schema.columns WHERE table_schema = DATABASE() AND table_name = ? AND column_name = ?";
            Integer count = jdbcTemplate.queryForObject(sql, Integer.class, tableName, columnName);
            return count != null && count > 0;
        } catch (Exception e) {
            log.warn("检查列存在性失败: {}", e.getMessage());
            return false;
        }
    }

    /**
     * 对敏感字段进行脱敏
     */
    private List<Map<String, Object>> maskSensitiveFields(String tableName, Long userId, List<Map<String, Object>> rows) {
        if (rows == null || rows.isEmpty()) {
            return rows;
        }

        // 获取表的所有列
        Map<String, Object> firstRow = rows.get(0);
        Set<String> columns = firstRow.keySet();

        for (String column : columns) {
            // 如果用户对这个字段没有编辑权限，进行脱敏
            if (maskingService.isSensitiveField(column)) {
                boolean shouldMask = permissionService.shouldMaskField(tableName, column, userId);
                if (shouldMask) {
                    for (Map<String, Object> row : rows) {
                        Object value = row.get(column);
                        if (value != null) {
                            row.put(column, maskingService.maskField(tableName, column, value));
                        }
                    }
                }
            }
        }
        return rows;
    }

    /**
     * 根据 SQL 类型、字段名、注释推断前端组件类型
     */
    private String detectFieldType(String sqlType, String fieldName, String comment) {
        String type = sqlType.toLowerCase();
        
        // 特殊字段名识别为下拉框
        if (isEnumField(fieldName)) {
            return "select";
        }
        
        // 从注释中解析枚举选项
        if (parseEnumOptions(comment) != null) {
            return "select";
        }
        
        // 根据 SQL 类型推断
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
    
    /**
     * 判断是否为枚举字段
     */
    private boolean isEnumField(String fieldName) {
        // 常见的枚举字段名
        Set<String> enumFields = Set.of(
            "status", "deleted", "is_deleted", "is_enable", "enabled",
            "role_id", "gender", "sex", "type", "level", "priority"
        );
        return enumFields.contains(fieldName.toLowerCase());
    }
    
    /**
     * 解析注释中的枚举选项，如 "状态：0-禁用，1-正常"
     * 返回 [{label: "禁用", value: 0}, {label: "正常", value: 1}] 或 null
     */
    private List<Map<String, Object>> parseEnumOptions(String comment) {
        if (comment == null || comment.isEmpty()) {
            return null;
        }
        
        // 简单匹配：数字-中文/英文/数字 选项
        // 如：0-禁用，1-正常  或  状态：0-禁用，1-正常
        java.util.regex.Pattern pattern = java.util.regex.Pattern.compile(
            "(\\d+)\\s*[-－]\\s*([\\u4e00-\\u9fa5a-zA-Z0-9（）()]+)"
        );
        java.util.regex.Matcher matcher = pattern.matcher(comment);
        
        List<Map<String, Object>> options = new ArrayList<>();
        while (matcher.find()) {
            Map<String, Object> option = new HashMap<>();
            option.put("value", Integer.parseInt(matcher.group(1)));
            option.put("label", matcher.group(2).replace("（", "(").replace("）", ")"));
            options.add(option);
        }
        
        return options.size() >= 2 ? options : null;  // 至少需要2个选项才认为是枚举
    }

    /**
     * 获取表的外键关联关系
     */
    public ForeignKeyInfoDTO getTableRelations(String tableName) {
        ForeignKeyInfoDTO dto = new ForeignKeyInfoDTO();
        dto.setTableName(tableName);
        
        // 从 INFORMATION_SCHEMA 读取外键关系
        String sql = """
            SELECT 
                kcu.COLUMN_NAME as foreign_key,
                kcu.REFERENCED_TABLE_NAME as target_table,
                kcu.REFERENCED_COLUMN_NAME as target_key
            FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
            WHERE kcu.TABLE_SCHEMA = DATABASE()
                AND kcu.TABLE_NAME = ?
                AND kcu.REFERENCED_TABLE_NAME IS NOT NULL
            """;
        
        List<ForeignKeyInfoDTO.ForeignKeyRelation> relations = new ArrayList<>();
        
        try {
            List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql, tableName);
            for (Map<String, Object> row : rows) {
                ForeignKeyInfoDTO.ForeignKeyRelation rel = new ForeignKeyInfoDTO.ForeignKeyRelation();
                rel.setForeignKey((String) row.get("foreign_key"));
                rel.setTargetTable((String) row.get("target_table"));
                rel.setTargetKey((String) row.get("target_key"));
                rel.setRelationType("many-to-one");
                rel.setDescription(rel.getForeignKey() + " → " + rel.getTargetTable() + "." + rel.getTargetKey());
                relations.add(rel);
            }
        } catch (Exception e) {
            log.warn("获取表关系失败: {}", e.getMessage());
        }
        
        dto.setRelations(relations);
        return dto;
    }

    /**
     * 执行 JOIN 查询
     */
    public DynamicQueryResponse queryWithJoin(DynamicQueryRequest request) {
        String mainTable = request.getTableName();
        List<DynamicQueryRequest.JoinConfig> joins = request.getJoins();
        List<DynamicQueryRequest.SearchCondition> conditions = request.getConditions();
        List<DynamicQueryRequest.OrderCondition> orders = request.getOrders();
        int page = request.getPage() != null ? request.getPage() : 1;
        int pageSize = request.getPageSize() != null ? request.getPageSize() : 25;
        
        StringBuilder sql = new StringBuilder("SELECT * FROM ").append(mainTable);
        StringBuilder countSql = new StringBuilder("SELECT COUNT(*) FROM ").append(mainTable);
        List<Object> params = new ArrayList<>();
        List<Object> countParams = new ArrayList<>();
        
        // JOIN 子句
        if (joins != null && !joins.isEmpty()) {
            for (DynamicQueryRequest.JoinConfig join : joins) {
                sql.append(" ").append(join.getType() != null ? join.getType() : "LEFT")
                   .append(" JOIN ").append(join.getTable())
                   .append(" ON ").append(join.getOn());
                countSql.append(" ").append(join.getType() != null ? join.getType() : "LEFT")
                   .append(" JOIN ").append(join.getTable())
                   .append(" ON ").append(join.getOn());
            }
        }
        
        // WHERE 条件
        if (conditions != null && !conditions.isEmpty()) {
            StringBuilder where = new StringBuilder(" WHERE ");
            for (int i = 0; i < conditions.size(); i++) {
                if (i > 0) where.append(" AND ");
                DynamicQueryRequest.SearchCondition cond = conditions.get(i);
                where.append(cond.getField()).append(" LIKE ?");
                params.add("%" + cond.getValue() + "%");
                countParams.add("%" + cond.getValue() + "%");
            }
            String whereStr = where.toString().replace(" WHERE ", "");
            sql.append(" WHERE ").append(whereStr);
            countSql.append(where);
        }
        
        // ORDER BY
        if (orders != null && !orders.isEmpty()) {
            sql.append(" ORDER BY ");
            for (int i = 0; i < orders.size(); i++) {
                if (i > 0) sql.append(", ");
                DynamicQueryRequest.OrderCondition order = orders.get(i);
                sql.append(order.getField()).append(" ").append(order.getSort() != null ? order.getSort() : "ASC");
            }
        }
        
        // 分页
        int offset = (page - 1) * pageSize;
        sql.append(" LIMIT ").append(pageSize).append(" OFFSET ").append(offset);
        
        log.info("JOIN Query SQL: {}", sql);
        
        // 执行计数查询
        int total = jdbcTemplate.queryForObject(countSql.toString(), countParams.toArray(), Integer.class);
        
        // 执行数据查询
        List<Map<String, Object>> rows = jdbcTemplate.queryForList(sql.toString(), params.toArray());
        
        DynamicQueryResponse response = new DynamicQueryResponse();
        response.setData(rows);
        response.setTotal(total);
        response.setSuccess(true);
        
        return response;
    }

    /**
     * 执行统计分析 (COUNT, SUM, AVG, MAX, MIN)
     */
    public List<Map<String, Object>> analyze(AnalyzeRequest request) {
        String tableName = request.getTableName();
        List<String> metrics = request.getMetrics();
        List<String> groupBy = request.getGroupBy();
        List<DynamicQueryRequest.SearchCondition> conditions = request.getConditions();

        // 构建 SELECT 子句
        StringBuilder select = new StringBuilder();
        if (groupBy != null && !groupBy.isEmpty()) {
            select.append(String.join(", ", groupBy));
            select.append(", ");
        }
        select.append(String.join(", ", metrics));

        // 构建 SQL
        StringBuilder sql = new StringBuilder("SELECT ").append(select).append(" FROM ").append(tableName);
        List<Object> params = new ArrayList<>();

        // WHERE 条件
        if (conditions != null && !conditions.isEmpty()) {
            sql.append(" WHERE ");
            for (int i = 0; i < conditions.size(); i++) {
                if (i > 0) sql.append(" AND ");
                DynamicQueryRequest.SearchCondition cond = conditions.get(i);
                sql.append(cond.getField()).append(" LIKE ?");
                params.add("%" + cond.getValue() + "%");
            }
        }

        // GROUP BY
        if (groupBy != null && !groupBy.isEmpty()) {
            sql.append(" GROUP BY ").append(String.join(", ", groupBy));
        }

        log.info("Analyze SQL: {} params: {}", sql, params);

        // 执行查询
        return jdbcTemplate.queryForList(sql.toString(), params.toArray());
    }
}
