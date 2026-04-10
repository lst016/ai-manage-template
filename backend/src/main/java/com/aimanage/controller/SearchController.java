package com.aimanage.controller;

import com.aimanage.service.ElasticsearchService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class SearchController {
    
    @Autowired
    private ElasticsearchService elasticsearchService;
    
    /**
     * GET /api/search?q=keyword
     * Full-text search across all indexed tables
     */
    @GetMapping("/search")
    public Result<Map<String, Object>> search(
            @RequestParam String q,
            @RequestParam(required = false) String tableName,
            @RequestParam(required = false, defaultValue = "0") Integer from,
            @RequestParam(required = false, defaultValue = "10") Integer size) {
        Map<String, Object> response = elasticsearchService.searchWithAggregations(q, tableName);
        return Result.success(response);
    }
    
    /**
     * GET /api/es/indexes
     * List all ES indexes / indexed tables
     */
    @GetMapping("/es/indexes")
    public Result<List<Map<String, Object>>> listIndexes() {
        return Result.success(elasticsearchService.listIndexes());
    }
    
    /**
     * POST /api/es/index/{tableName}/refresh
     * Force refresh an index
     */
    @PostMapping("/es/index/{tableName}/refresh")
    public Result<Map<String, Object>> refreshIndex(@PathVariable String tableName) {
        return Result.success(elasticsearchService.refreshIndex(tableName));
    }
}
