package com.aimanage.controller;

import com.aimanage.entity.ApiKey;
import com.aimanage.service.OpenApiService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/open")
public class OpenApiController {
    
    private static final String HEADER_API_KEY = "X-API-Key";
    private static final String HEADER_API_SECRET = "X-API-Secret";
    
    @Autowired
    private OpenApiService openApiService;
    
    /**
     * 分页查询数据
     * GET /api/open/{tableName}
     */
    @GetMapping("/{tableName}")
    public Result<Map<String, Object>> queryData(
            @PathVariable String tableName,
            @RequestParam Map<String, Object> params) {
        try {
            ApiKey apiKey = authenticate();
            openApiService.checkRateLimit(apiKey);
            
            Map<String, Object> result = openApiService.queryData(tableName, params);
            return Result.success(result);
        } catch (OpenApiService.ApiException e) {
            return Result.error(e.getCode(), e.getMessage());
        }
    }
    
    /**
     * 获取单条数据
     * GET /api/open/{tableName}/{id}
     */
    @GetMapping("/{tableName}/{id}")
    public Result<Object> getById(
            @PathVariable String tableName,
            @PathVariable Long id) {
        try {
            ApiKey apiKey = authenticate();
            openApiService.checkRateLimit(apiKey);
            
            Object result = openApiService.getById(tableName, id);
            if (result == null) {
                return Result.error(404, "Record not found");
            }
            return Result.success(result);
        } catch (OpenApiService.ApiException e) {
            return Result.error(e.getCode(), e.getMessage());
        }
    }
    
    /**
     * 创建数据
     * POST /api/open/{tableName}
     */
    @PostMapping("/{tableName}")
    public Result<Map<String, Object>> createData(
            @PathVariable String tableName,
            @RequestBody Map<String, Object> data) {
        try {
            ApiKey apiKey = authenticate();
            openApiService.checkRateLimit(apiKey);
            
            Object id = openApiService.createData(tableName, data);
            Map<String, Object> result = new HashMap<>();
            result.put("id", id);
            return Result.success(result);
        } catch (OpenApiService.ApiException e) {
            return Result.error(e.getCode(), e.getMessage());
        }
    }
    
    /**
     * 更新数据
     * PUT /api/open/{tableName}/{id}
     */
    @PutMapping("/{tableName}/{id}")
    public Result<Map<String, Object>> updateData(
            @PathVariable String tableName,
            @PathVariable Long id,
            @RequestBody Map<String, Object> data) {
        try {
            ApiKey apiKey = authenticate();
            openApiService.checkRateLimit(apiKey);
            
            int affected = openApiService.updateData(tableName, id, data);
            Map<String, Object> result = new HashMap<>();
            result.put("affected", affected);
            return Result.success(result);
        } catch (OpenApiService.ApiException e) {
            return Result.error(e.getCode(), e.getMessage());
        }
    }
    
    /**
     * 删除数据
     * DELETE /api/open/{tableName}/{id}
     */
    @DeleteMapping("/{tableName}/{id}")
    public Result<Map<String, Object>> deleteData(
            @PathVariable String tableName,
            @PathVariable Long id) {
        try {
            ApiKey apiKey = authenticate();
            openApiService.checkRateLimit(apiKey);
            
            int affected = openApiService.deleteData(tableName, id);
            Map<String, Object> result = new HashMap<>();
            result.put("affected", affected);
            return Result.success(result);
        } catch (OpenApiService.ApiException e) {
            return Result.error(e.getCode(), e.getMessage());
        }
    }
    
    /**
     * 认证 API Key
     */
    private ApiKey authenticate() {
        String apiKey = RequestContext.getHeader(HEADER_API_KEY);
        String apiSecret = RequestContext.getHeader(HEADER_API_SECRET);
        return openApiService.validateApiKey(apiKey, apiSecret);
    }
}
