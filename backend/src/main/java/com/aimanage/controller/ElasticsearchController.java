package com.aimanage.controller;

import com.aimanage.service.ElasticsearchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/elasticsearch")
public class ElasticsearchController {
    
    @Autowired
    private ElasticsearchService service;
    
    @GetMapping("/search")
    public Result<Map<String, Object>> search(
            @RequestParam String query,
            @RequestParam(required = false) String tableName,
            @RequestParam(required = false) Integer from,
            @RequestParam(required = false) Integer size) {
        return Result.success(service.searchWithAggregations(query, tableName));
    }
    
    @GetMapping("/indexes")
    public Result<List<Map<String, Object>>> listIndexes() {
        return Result.success(service.listIndexes());
    }
    
    @PostMapping("/index/{tableName}/refresh")
    public Result<Map<String, Object>> refreshIndex(@PathVariable String tableName) {
        return Result.success(service.refreshIndex(tableName));
    }
}
