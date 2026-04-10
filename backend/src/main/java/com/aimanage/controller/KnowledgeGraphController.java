package com.aimanage.controller;

import com.aimanage.entity.KnowledgeGraph;
import com.aimanage.entity.KgEntity;
import com.aimanage.entity.KgRelation;
import com.aimanage.service.KnowledgeGraphService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/kg/graph")
@CrossOrigin(origins = "*")
public class KnowledgeGraphController {

    private final KnowledgeGraphService kgService;

    public KnowledgeGraphController(KnowledgeGraphService kgService) {
        this.kgService = kgService;
    }

    @GetMapping("/list")
    public Result<List<KnowledgeGraph>> listGraphs() {
        return Result.success(kgService.listGraphs());
    }

    @GetMapping("/{id}")
    public Result<KnowledgeGraph> getGraph(@PathVariable Long id) {
        KnowledgeGraph graph = kgService.getGraph(id);
        if (graph == null) {
            return Result.error("图谱不存在");
        }
        return Result.success(graph);
    }

    @PostMapping("/create")
    public Result<KnowledgeGraph> createGraph(@RequestBody Map<String, String> body) {
        String name = body.get("name");
        String description = body.get("description");
        String schemaConfig = body.get("schemaConfig");
        KnowledgeGraph graph = kgService.createGraph(name, description, schemaConfig);
        return Result.success(graph);
    }

    @PutMapping("/{id}")
    public Result<KnowledgeGraph> updateGraph(@PathVariable Long id, @RequestBody Map<String, String> body) {
        KnowledgeGraph graph = kgService.updateGraph(
            id,
            body.get("name"),
            body.get("description"),
            body.get("schemaConfig"),
            body.get("status")
        );
        if (graph == null) {
            return Result.error("图谱不存在");
        }
        return Result.success(graph);
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteGraph(@PathVariable Long id) {
        kgService.deleteGraph(id);
        return Result.success(null);
    }

    @GetMapping("/{graphId}/entities")
    public Result<List<KgEntity>> getEntities(@PathVariable Long graphId) {
        return Result.success(kgService.getEntities(graphId));
    }

    @PostMapping("/{graphId}/entity")
    public Result<KgEntity> addEntity(@PathVariable Long graphId, @RequestBody Map<String, String> body) {
        KgEntity entity = kgService.addEntity(
            graphId,
            body.get("entityType"),
            body.get("name"),
            body.get("properties")
        );
        return Result.success(entity);
    }

    @GetMapping("/{graphId}/relations")
    public Result<List<KgRelation>> getRelations(@PathVariable Long graphId) {
        return Result.success(kgService.getRelations(graphId));
    }

    @PostMapping("/{graphId}/relation")
    public Result<KgRelation> addRelation(@PathVariable Long graphId, @RequestBody Map<String, Object> body) {
        KgRelation relation = kgService.addRelation(
            graphId,
            ((Number) body.get("sourceEntityId")).longValue(),
            ((Number) body.get("targetEntityId")).longValue(),
            (String) body.get("relationType"),
            (String) body.get("properties")
        );
        return Result.success(relation);
    }
}
