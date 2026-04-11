package com.aimanage.controller;

import com.aimanage.dto.*;
import com.aimanage.service.AiChatService;
import com.aimanage.service.DynamicPermissionService;
import com.aimanage.service.DynamicTableService;
import com.aimanage.service.PermissionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "*")
public class DynamicController {

    private final DynamicTableService dynamicTableService;
    private final AiChatService aiChatService;
    private final PermissionService permissionService;
    private final DynamicPermissionService dynamicPermissionService;

    public DynamicController(DynamicTableService dynamicTableService, AiChatService aiChatService, PermissionService permissionService, DynamicPermissionService dynamicPermissionService) {
        this.dynamicTableService = dynamicTableService;
        this.aiChatService = aiChatService;
        this.permissionService = permissionService;
        this.dynamicPermissionService = dynamicPermissionService;
    }

    /**
     * 菜单接口 - 返回所有页面路径（开发模式）
     * 前端 permissionWrapper 需要这些路径来判断页面是否有权限显示
     */
    @GetMapping("/menu")
    public Result<List<String>> getMenu() {
        // 返回所有页面路径，让开发模式下所有页面都能显示
        return Result.success(List.of(
            "dashboard",
            "system/list",
            "system/list/detail",
            "aiDynamic"
        ));
    }

    /**
     * 获取所有表
     */
    @GetMapping("/dynamic/tables")
    public Result<List<String>> getAllTables() {
        return Result.success(dynamicTableService.getAllTables());
    }

    /**
     * 获取表配置
     */
    @GetMapping("/dynamic/config/{tableName}")
    public Result<TableConfigDTO> getTableConfig(@PathVariable String tableName) {
        return Result.success(dynamicTableService.getTableConfig(tableName));
    }

    /**
     * 动态查询数据
     */
    @PostMapping("/dynamic/query")
    public Result<DynamicQueryResponse> queryData(@RequestBody DynamicQueryRequest request) {
        return Result.success(dynamicTableService.queryData(request));
    }

    /**
     * 动态查询数据 - 分页接口（供 usePagination 使用）
     */
    @PostMapping("/dynamic/query/list")
    public Result<Map<String, Object>> queryDataList(@RequestBody DynamicQueryRequest request) {
        DynamicQueryResponse response = dynamicTableService.queryData(request);
        return Result.success(Map.of(
            "totalCount", response.getTotal(),
            "items", response.getData() != null ? response.getData() : List.of(),
            "currentPage", request.getPage() != null ? request.getPage() : 1
        ));
    }

    /**
     * 自然语言查询
     */
    @PostMapping("/dynamic/natural-query")
    public Result<NaturalQueryResponse> naturalQuery(@RequestBody NaturalQueryRequest request) {
        NaturalQueryResponse response = aiChatService.naturalQuery(
            request.getMessage(), 
            request.getTableName()
        );
        return Result.success(response);
    }

    /**
     * AI 数据分析
     */
    @PostMapping("/analyze")
    public Result<String> analyzeData(@RequestBody Map<String, String> request) {
        String data = request.get("data");
        String question = request.get("question");
        String result = aiChatService.analyzeData(data, question);
        return Result.success(result);
    }

    /**
     * 获取表关联关系
     */
    @GetMapping("/dynamic/relations/{tableName}")
    public Result<ForeignKeyInfoDTO> getTableRelations(@PathVariable String tableName) {
        return Result.success(dynamicTableService.getTableRelations(tableName));
    }

    /**
     * 获取表权限配置 (V2.1 新权限系统)
     * 使用 sys_user_permission 和 sys_role_permission_v2 表
     */
    @GetMapping("/dynamic/permission/{tableName}")
    public Result<TablePermissionDTO> getTablePermission(
            @PathVariable String tableName,
            @RequestHeader(value = "X-User-Id", required = false, defaultValue = "1") Long userId) {
        return Result.success(dynamicPermissionService.getTablePermission(tableName, userId));
    }

    /**
     * 获取表权限配置 (兼容旧系统)
     * 使用 sys_table_permission 和 sys_field_permission 表
     */
    @GetMapping("/dynamic/permission/legacy/{tableName}")
    public Result<TablePermissionDTO> getTablePermissionLegacy(
            @PathVariable String tableName,
            @RequestHeader(value = "X-User-Id", required = false, defaultValue = "1") Long userId) {
        return Result.success(permissionService.getTablePermission(tableName, userId));
    }

    /**
     * JOIN 查询
     */
    @PostMapping("/dynamic/query/join")
    public Result<DynamicQueryResponse> queryWithJoin(@RequestBody DynamicQueryRequest request) {
        return Result.success(dynamicTableService.queryWithJoin(request));
    }

    /**
     * 统计分析 (COUNT, SUM, AVG, MAX, MIN, GROUP BY)
     */
    @PostMapping("/dynamic/analyze")
    public Result<List<Map<String, Object>>> analyze(@RequestBody AnalyzeRequest request) {
        return Result.success(dynamicTableService.analyze(request));
    }
}
