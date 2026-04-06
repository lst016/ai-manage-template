package com.aimanage.controller;

import com.aimanage.entity.SysBatchOperation;
import com.aimanage.service.BatchOperationService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 批量操作控制器
 */
@RestController
@RequestMapping("/api/batch")
@CrossOrigin(origins = "*")
public class BatchOperationController {

    private final BatchOperationService batchOperationService;

    public BatchOperationController(BatchOperationService batchOperationService) {
        this.batchOperationService = batchOperationService;
    }

    /**
     * 批量删除
     * POST /api/batch/delete
     * Body: { tableName: string, ids: number[] }
     */
    @PostMapping("/delete")
    public Result<SysBatchOperation> batchDelete(@RequestBody BatchDeleteRequest request) {
        if (request.getTableName() == null || request.getIds() == null || request.getIds().isEmpty()) {
            return Result.error("表名和ID列表不能为空");
        }
        SysBatchOperation result = batchOperationService.batchDelete(request.getTableName(), request.getIds());
        return Result.success(result);
    }

    /**
     * 批量更新
     * POST /api/batch/update
     * Body: { tableName: string, ids: number[], fields: { fieldName: value } }
     */
    @PostMapping("/update")
    public Result<SysBatchOperation> batchUpdate(@RequestBody BatchUpdateRequest request) {
        if (request.getTableName() == null || request.getIds() == null || request.getIds().isEmpty()) {
            return Result.error("表名和ID列表不能为空");
        }
        if (request.getFields() == null || request.getFields().isEmpty()) {
            return Result.error("更新字段不能为空");
        }
        SysBatchOperation result = batchOperationService.batchUpdate(
            request.getTableName(), request.getIds(), request.getFields());
        return Result.success(result);
    }

    /**
     * 操作历史查询
     * GET /api/batch/history?page=1&size=20
     */
    @GetMapping("/history")
    public Result<Map<String, Object>> getOperationHistory(
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "20") int size) {
        Map<String, Object> result = batchOperationService.getOperationHistory(page, size);
        return Result.success(result);
    }

    /**
     * 删除前校验
     * POST /api/batch/validate-delete
     * Body: { tableName: string, ids: number[] }
     */
    @PostMapping("/validate-delete")
    public Result<Map<String, Object>> validateBeforeDelete(@RequestBody BatchDeleteRequest request) {
        if (request.getTableName() == null || request.getIds() == null) {
            return Result.error("表名和ID列表不能为空");
        }
        Map<String, Object> result = batchOperationService.validateBeforeDelete(request.getTableName(), request.getIds());
        return Result.success(result);
    }

    /**
     * 按条件删除
     * POST /api/batch/delete-by-condition
     * Body: { tableName: string, conditions: { field: value }, operatorId: number }
     */
    @PostMapping("/delete-by-condition")
    public Result<SysBatchOperation> batchDeleteByCondition(@RequestBody BatchDeleteByConditionRequest request) {
        if (request.getTableName() == null) {
            return Result.error("表名不能为空");
        }
        SysBatchOperation result = batchOperationService.batchDeleteByCondition(
            request.getTableName(),
            request.getConditions(),
            request.getOperatorId()
        );
        return Result.success(result);
    }

    // ========== Request DTOs ==========

    public static class BatchDeleteRequest {
        private String tableName;
        private List<Long> ids;

        public String getTableName() { return tableName; }
        public void setTableName(String tableName) { this.tableName = tableName; }
        public List<Long> getIds() { return ids; }
        public void setIds(List<Long> ids) { this.ids = ids; }
    }

    public static class BatchUpdateRequest {
        private String tableName;
        private List<Long> ids;
        private Map<String, Object> fields;

        public String getTableName() { return tableName; }
        public void setTableName(String tableName) { this.tableName = tableName; }
        public List<Long> getIds() { return ids; }
        public void setIds(List<Long> ids) { this.ids = ids; }
        public Map<String, Object> getFields() { return fields; }
        public void setFields(Map<String, Object> fields) { this.fields = fields; }
    }

    public static class BatchDeleteByConditionRequest {
        private String tableName;
        private Map<String, Object> conditions;
        private Long operatorId;

        public String getTableName() { return tableName; }
        public void setTableName(String tableName) { this.tableName = tableName; }
        public Map<String, Object> getConditions() { return conditions; }
        public void setConditions(Map<String, Object> conditions) { this.conditions = conditions; }
        public Long getOperatorId() { return operatorId; }
        public void setOperatorId(Long operatorId) { this.operatorId = operatorId; }
    }
}
