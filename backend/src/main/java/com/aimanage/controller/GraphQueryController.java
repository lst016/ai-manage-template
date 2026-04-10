package com.aimanage.controller;

import com.aimanage.entity.KgQueryHistory;
import com.aimanage.service.KnowledgeGraphService;
import com.aimanage.service.GraphAnalyticsService;
import com.aimanage.repository.KgQueryHistoryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/kg/query")
@CrossOrigin(origins = "*")
public class GraphQueryController {

    private final KnowledgeGraphService kgService;
    private final GraphAnalyticsService analyticsService;
    private final KgQueryHistoryRepository queryHistoryRepository;

    public GraphQueryController(
            KnowledgeGraphService kgService,
            GraphAnalyticsService analyticsService,
            KgQueryHistoryRepository queryHistoryRepository) {
        this.kgService = kgService;
        this.analyticsService = analyticsService;
        this.queryHistoryRepository = queryHistoryRepository;
    }

    @PostMapping("/{graphId}/cypher")
    public Result<Map<String, Object>> executeCypher(@PathVariable Long graphId, @RequestBody Map<String, String> body) {
        String cypher = body.get("cypher");
        if (cypher == null || cypher.isBlank()) {
            return Result.error("cypher query cannot be empty");
        }
        Map<String, Object> result = kgService.executeCypherQuery(graphId, cypher);
        return Result.success(result);
    }

    @GetMapping("/{graphId}/dfs/{startEntityId}")
    public Result<List<Long>> dfs(@PathVariable Long graphId, @PathVariable Long startEntityId) {
        List<Long> path = analyticsService.dfs(graphId, startEntityId);
        return Result.success(path);
    }

    @GetMapping("/{graphId}/bfs/{startEntityId}")
    public Result<List<Long>> bfs(@PathVariable Long graphId, @PathVariable Long startEntityId) {
        List<Long> path = analyticsService.bfs(graphId, startEntityId);
        return Result.success(path);
    }

    @GetMapping("/{graphId}/shortest-path")
    public Result<List<Long>> shortestPath(
            @PathVariable Long graphId,
            @RequestParam Long sourceId,
            @RequestParam Long targetId) {
        List<Long> path = analyticsService.shortestPath(graphId, sourceId, targetId);
        return Result.success(path);
    }

    @GetMapping("/{graphId}/pagerank")
    public Result<Map<Long, Double>> pageRank(
            @PathVariable Long graphId,
            @RequestParam(defaultValue = "10") int iterations) {
        Map<Long, Double> ranks = analyticsService.pageRank(graphId, iterations);
        return Result.success(ranks);
    }

    @GetMapping("/{graphId}/adjacency")
    public Result<Map<Long, List<Long>>> adjacencyList(@PathVariable Long graphId) {
        Map<Long, List<Long>> adj = analyticsService.buildAdjacencyListFromGraph(graphId);
        return Result.success(adj);
    }

    @GetMapping("/{graphId}/history")
    public Result<Page<KgQueryHistory>> getQueryHistory(
            @PathVariable Long graphId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Page<KgQueryHistory> history = queryHistoryRepository.findByGraphId(graphId, PageRequest.of(page, size));
        return Result.success(history);
    }
}
