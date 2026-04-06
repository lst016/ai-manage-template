package com.aimanage.service;

import com.aimanage.entity.SysBatchOperation;
import com.aimanage.repository.SysBatchOperationRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.*;

/**
 * 批量操作服务
 * 支持批量删除、批量更新、操作历史查询、删除前校验
 */
@Service
public class BatchOperationService {

    private static final Logger log = LoggerFactory.getLogger(BatchOperationService.class);

    @PersistenceContext
    private EntityManager entityManager;

    private final JdbcTemplate jdbcTemplate;
    private final SysBatchOperationRepository batchOperationRepository;
    private final ObjectMapper objectMapper;

    public BatchOperationService(JdbcTemplate jdbcTemplate,
                                  SysBatchOperationRepository batchOperationRepository,
                                  ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.batchOperationRepository = batchOperationRepository;
        this.objectMapper = objectMapper;
    }

    /**
     * 批量删除
     * @param tableName 表名
     * @param ids 要删除的记录ID列表
     * @return 批量操作记录
     */
    @Transactional
    public SysBatchOperation batchDelete(String tableName, List<Long> ids) {
        log.info("批量删除开始: table={}, ids={}", tableName, ids);

        // 校验删除条件
        Map<String, Object> validation = validateBeforeDelete(tableName, ids);
        if (!(Boolean) validation.get("allowed")) {
            SysBatchOperation operation = createOperation("DELETE", tableName, ids, null, "FAILED");
            operation.setFailCount(ids.size());
            operation.setErrorMessage((String) validation.get("reason"));
            return batchOperationRepository.save(operation);
        }

        SysBatchOperation operation = createOperation("DELETE", tableName, ids, null, "RUNNING");
        operation = batchOperationRepository.save(operation);

        try {
            int successCount = 0;
            int failCount = 0;
            List<String> errors = new ArrayList<>();

            // 执行批量删除
            String sql = "DELETE FROM " + tableName + " WHERE id = ?";
            for (Long id : ids) {
                try {
                    int affected = jdbcTemplate.update(sql, id);
                    if (affected > 0) {
                        successCount++;
                    } else {
                        failCount++;
                        errors.add("ID " + id + " not found");
                    }
                } catch (Exception e) {
                    failCount++;
                    errors.add("ID " + id + ": " + e.getMessage());
                    log.warn("删除失败: id={}, error={}", id, e.getMessage());
                }
            }

            operation.setTotalCount(ids.size());
            operation.setSuccessCount(successCount);
            operation.setFailCount(failCount);
            operation.setStatus(failCount == 0 ? "SUCCESS" : "PARTIAL");
            if (!errors.isEmpty()) {
                operation.setErrorMessage(String.join("; ", errors));
            }
        } catch (Exception e) {
            operation.setStatus("FAILED");
            operation.setFailCount(ids.size());
            operation.setErrorMessage(e.getMessage());
            log.error("批量删除异常: {}", e.getMessage(), e);
        }

        return batchOperationRepository.save(operation);
    }

    /**
     * 批量更新
     * @param tableName 表名
     * @param ids 要更新的记录ID列表
     * @param fields 要更新的字段及值 (字段名 -> 值)
     * @return 批量操作记录
     */
    @Transactional
    public SysBatchOperation batchUpdate(String tableName, List<Long> ids, Map<String, Object> fields) {
        log.info("批量更新开始: table={}, ids={}, fields={}", tableName, ids, fields.keySet());

        if (fields == null || fields.isEmpty()) {
            throw new IllegalArgumentException("更新字段不能为空");
        }

        SysBatchOperation operation = createOperation("UPDATE", tableName, ids, null, "RUNNING");
        operation = batchOperationRepository.save(operation);

        try {
            // 构建 UPDATE SQL
            StringBuilder sql = new StringBuilder("UPDATE ");
            sql.append(tableName).append(" SET ");
            
            List<Object> params = new ArrayList<>();
            List<String> setClauses = new ArrayList<>();
            for (String field : fields.keySet()) {
                setClauses.add(field + " = ?");
                params.add(fields.get(field));
            }
            sql.append(String.join(", ", setClauses));
            sql.append(" WHERE id = ?");

            int successCount = 0;
            int failCount = 0;
            List<String> errors = new ArrayList<>();

            for (Long id : ids) {
                try {
                    List<Object> rowParams = new ArrayList<>(params);
                    rowParams.add(id);
                    int affected = jdbcTemplate.update(sql.toString(), rowParams.toArray());
                    if (affected > 0) {
                        successCount++;
                    } else {
                        failCount++;
                        errors.add("ID " + id + " not found or no change");
                    }
                } catch (Exception e) {
                    failCount++;
                    errors.add("ID " + id + ": " + e.getMessage());
                    log.warn("更新失败: id={}, error={}", id, e.getMessage());
                }
            }

            operation.setTotalCount(ids.size());
            operation.setSuccessCount(successCount);
            operation.setFailCount(failCount);
            operation.setStatus(failCount == 0 ? "SUCCESS" : "PARTIAL");
            if (!errors.isEmpty()) {
                operation.setErrorMessage(String.join("; ", errors));
            }
        } catch (Exception e) {
            operation.setStatus("FAILED");
            operation.setFailCount(ids.size());
            operation.setErrorMessage(e.getMessage());
            log.error("批量更新异常: {}", e.getMessage(), e);
        }

        return batchOperationRepository.save(operation);
    }

    /**
     * 获取操作历史（分页）
     * @param page 页码 (从1开始)
     * @param size 每页大小
     * @return 分页结果
     */
    public Map<String, Object> getOperationHistory(int page, int size) {
        int offset = (page - 1) * size;
        
        // 查询总数
        long total = batchOperationRepository.count();
        
        // 分页查询
        List<SysBatchOperation> records = batchOperationRepository.findAllByOrderByCreatedAtDesc(offset, size);
        
        Map<String, Object> result = new HashMap<>();
        result.put("records", records);
        result.put("total", total);
        result.put("page", page);
        result.put("size", size);
        
        return result;
    }

    /**
     * 删除前校验 - 检查外键引用等
     * @param tableName 表名
     * @param ids 要删除的记录ID
     * @return 校验结果 {allowed: boolean, reason: String, references: List}
     */
    public Map<String, Object> validateBeforeDelete(String tableName, List<Long> ids) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("allowed", true);
        result.put("reason", null);
        result.put("references", Collections.emptyList());

        try {
            // 从 INFORMATION_SCHEMA 获取外键引用信息
            String fkSql = """
                SELECT 
                    kcu.TABLE_NAME as referencing_table,
                    kcu.COLUMN_NAME as referencing_column,
                    kcu.REFERENCED_TABLE_NAME as referenced_table,
                    kcu.REFERENCED_COLUMN_NAME as referenced_column
                FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE kcu
                WHERE kcu.REFERENCED_TABLE_NAME = ?
                  AND kcu.TABLE_SCHEMA = DATABASE()
                """;

            List<Map<String, Object>> fkRelations = jdbcTemplate.queryForList(fkSql, tableName);

            if (fkRelations.isEmpty()) {
                return result; // 没有外键引用，允许删除
            }

            List<Map<String, Object>> references = new ArrayList<>();

            for (Map<String, Object> fk : fkRelations) {
                String refTable = (String) fk.get("referencing_table");
                String refColumn = (String) fk.get("referencing_column");

                // 检查是否有实际的引用记录
                String checkSql = String.format(
                    "SELECT COUNT(*) FROM %s WHERE %s IN (%s)",
                    refTable, refColumn,
                    ids.stream().map(String::valueOf).reduce((a, b) -> a + "," + b).orElse("NULL")
                );

                try {
                    Integer count = jdbcTemplate.queryForObject(checkSql, Integer.class);
                    if (count != null && count > 0) {
                        Map<String, Object> ref = new LinkedHashMap<>();
                        ref.put("referencingTable", refTable);
                        ref.put("referencingColumn", refColumn);
                        ref.put("recordCount", count);
                        references.add(ref);
                    }
                } catch (Exception e) {
                    log.warn("检查外键引用时出错: refTable={}, {}", refTable, e.getMessage());
                }
            }

            if (!references.isEmpty()) {
                result.put("allowed", false);
                result.put("references", references);
                result.put("reason", "存在 " + references.size() + " 个表的外键引用");
            }

        } catch (Exception e) {
            log.warn("删除前校验异常: {}", e.getMessage());
            // 校验异常不影响删除操作
        }

        return result;
    }

    /**
     * 根据条件批量删除
     * @param tableName 表名
     * @param conditions 筛选条件 (JSON格式)
     * @param operatorId 操作人ID
     * @return 批量操作记录
     */
    @Transactional
    public SysBatchOperation batchDeleteByCondition(String tableName, Map<String, Object> conditions, Long operatorId) {
        log.info("按条件批量删除: table={}, conditions={}", tableName, conditions);

        // 先统计符合条件的记录数
        StringBuilder countSql = new StringBuilder("SELECT COUNT(*) FROM ").append(tableName);
        StringBuilder whereSql = new StringBuilder();
        List<Object> params = new ArrayList<>();

        if (conditions != null && !conditions.isEmpty()) {
            whereSql.append(" WHERE ");
            int idx = 0;
            for (Map.Entry<String, Object> entry : conditions.entrySet()) {
                if (idx > 0) whereSql.append(" AND ");
                whereSql.append(entry.getKey()).append(" = ?");
                params.add(entry.getValue());
                idx++;
            }
        }

        int totalCount = jdbcTemplate.queryForObject(countSql.toString() + whereSql.toString(), Integer.class, params.toArray());

        SysBatchOperation operation = new SysBatchOperation();
        operation.setOperationType("DELETE");
        operation.setTableName(tableName);
        try {
            operation.setConditions(objectMapper.writeValueAsString(conditions));
        } catch (JsonProcessingException e) {
            operation.setConditions(conditions.toString());
        }
        operation.setStatus("RUNNING");
        operation.setTotalCount(totalCount);
        operation.setOperatorId(operatorId);
        operation = batchOperationRepository.save(operation);

        try {
            String deleteSql = "DELETE FROM " + tableName + whereSql.toString();
            int deleted = jdbcTemplate.update(deleteSql, params.toArray());

            operation.setSuccessCount(deleted);
            operation.setFailCount(totalCount - deleted);
            operation.setStatus("SUCCESS");
        } catch (Exception e) {
            operation.setStatus("FAILED");
            operation.setFailCount(totalCount);
            operation.setErrorMessage(e.getMessage());
            log.error("按条件删除异常: {}", e.getMessage(), e);
        }

        return batchOperationRepository.save(operation);
    }

    /**
     * 创建操作记录
     */
    private SysBatchOperation createOperation(String type, String tableName, List<Long> ids,
                                               Map<String, Object> conditions, String status) {
        SysBatchOperation operation = new SysBatchOperation();
        operation.setOperationType(type);
        operation.setTableName(tableName);
        operation.setStatus(status);
        operation.setTotalCount(ids != null ? ids.size() : 0);
        
        if (ids != null) {
            try {
                operation.setRecordIds(objectMapper.writeValueAsString(ids));
            } catch (JsonProcessingException e) {
                operation.setRecordIds(ids.toString());
            }
        }
        
        if (conditions != null) {
            try {
                operation.setConditions(objectMapper.writeValueAsString(conditions));
            } catch (JsonProcessingException e) {
                operation.setConditions(conditions.toString());
            }
        }

        return operation;
    }

    /**
     * 根据ID获取操作记录
     */
    public Optional<SysBatchOperation> getOperationById(Long id) {
        return batchOperationRepository.findById(id);
    }
}
