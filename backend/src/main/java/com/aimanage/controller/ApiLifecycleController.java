package com.aimanage.controller;

import com.aimanage.service.ApiLifecycleService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/api-lifecycle")
public class ApiLifecycleController {
    
    @Autowired
    private ApiLifecycleService service;
    
    @GetMapping("/versions")
    public Result<List<Map<String, Object>>> listVersions() {
        return Result.success(service.listVersions());
    }
    
    @PostMapping("/version/create")
    public Result<Map<String, Object>> createVersion(@RequestBody Map<String, Object> params) {
        return Result.success(service.createVersion(params));
    }
    
    @PostMapping("/deprecate")
    public Result<Map<String, Object>> deprecate(@RequestBody Map<String, Object> params) {
        return Result.success(service.deprecateApi(params));
    }
    
    @GetMapping("/deprecated")
    public Result<List<Map<String, Object>>> deprecated() {
        return Result.success(service.listDeprecatedApis());
    }
    
    @GetMapping("/tier/{apiKey}")
    public Result<Map<String, Object>> getTier(@PathVariable String apiKey) {
        return Result.success(service.getTierForApiKey(apiKey));
    }
}
