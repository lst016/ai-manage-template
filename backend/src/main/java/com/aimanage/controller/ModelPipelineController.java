package com.aimanage.controller;

import com.aimanage.entity.ModelPipeline;
import com.aimanage.entity.PipelineNode;
import com.aimanage.entity.PipelineVersion;
import com.aimanage.entity.PipelineExecution;
import com.aimanage.entity.ModelRouter;
import com.aimanage.service.ModelPipelineService;
import com.aimanage.service.PipelineExecutor;
import com.aimanage.service.ModelRouterService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/model-pipeline")
@CrossOrigin(origins = "*")
public class ModelPipelineController {

    private final ModelPipelineService pipelineService;
    private final PipelineExecutor pipelineExecutor;
    private final ModelRouterService routerService;

    public ModelPipelineController(
            ModelPipelineService pipelineService,
            PipelineExecutor pipelineExecutor,
            ModelRouterService routerService) {
        this.pipelineService = pipelineService;
        this.pipelineExecutor = pipelineExecutor;
        this.routerService = routerService;
    }

    @GetMapping("/list")
    public Result<List<ModelPipeline>> listPipelines() {
        return Result.success(pipelineService.listPipelines());
    }

    @GetMapping("/{id}")
    public Result<ModelPipeline> getPipeline(@PathVariable Long id) {
        ModelPipeline pipeline = pipelineService.getPipeline(id);
        if (pipeline == null) {
            return Result.error("流水线不存在");
        }
        return Result.success(pipeline);
    }

    @PostMapping("/create")
    public Result<ModelPipeline> createPipeline(@RequestBody Map<String, String> body) {
        ModelPipeline pipeline = pipelineService.createPipeline(
            body.get("name"),
            body.get("description"),
            body.get("config")
        );
        return Result.success(pipeline);
    }

    @PutMapping("/{id}")
    public Result<ModelPipeline> updatePipeline(@PathVariable Long id, @RequestBody Map<String, String> body) {
        ModelPipeline pipeline = pipelineService.updatePipeline(
            id,
            body.get("name"),
            body.get("description"),
            body.get("config"),
            body.get("status")
        );
        if (pipeline == null) {
            return Result.error("流水线不存在");
        }
        return Result.success(pipeline);
    }

    @DeleteMapping("/{id}")
    public Result<Void> deletePipeline(@PathVariable Long id) {
        pipelineService.deletePipeline(id);
        return Result.success(null);
    }

    @GetMapping("/{pipelineId}/nodes")
    public Result<List<PipelineNode>> getNodes(@PathVariable Long pipelineId) {
        return Result.success(pipelineService.getNodes(pipelineId));
    }

    @PostMapping("/{pipelineId}/node")
    public Result<PipelineNode> addNode(@PathVariable Long pipelineId, @RequestBody Map<String, Object> body) {
        PipelineNode node = pipelineService.addNode(
            pipelineId,
            (String) body.get("nodeType"),
            (String) body.get("modelKey"),
            body.get("positionX") != null ? ((Number) body.get("positionX")).intValue() : 0,
            body.get("positionY") != null ? ((Number) body.get("positionY")).intValue() : 0,
            (String) body.get("config"),
            (String) body.get("nextNodeIds")
        );
        return Result.success(node);
    }

    @DeleteMapping("/node/{nodeId}")
    public Result<Void> deleteNode(@PathVariable Long nodeId) {
        pipelineService.deleteNode(nodeId);
        return Result.success(null);
    }

    @PostMapping("/{pipelineId}/version")
    public Result<PipelineVersion> createVersion(@PathVariable Long pipelineId, @RequestBody Map<String, String> body) {
        PipelineVersion version = pipelineService.createVersion(
            pipelineId,
            body.get("version"),
            body.get("configSnapshot"),
            body.get("changelog")
        );
        return Result.success(version);
    }

    @GetMapping("/{pipelineId}/versions")
    public Result<List<PipelineVersion>> getVersions(@PathVariable Long pipelineId) {
        return Result.success(pipelineService.getVersions(pipelineId));
    }

    @PostMapping("/{pipelineId}/execute")
    public Result<PipelineExecution> execute(@PathVariable Long pipelineId, @RequestBody Map<String, String> body) {
        PipelineExecution execution = pipelineExecutor.execute(pipelineId, body.get("inputPayload"));
        return Result.success(execution);
    }

    @GetMapping("/{pipelineId}/executions")
    public Result<List<PipelineExecution>> getExecutions(
            @PathVariable Long pipelineId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return Result.success(pipelineExecutor.getExecutions(pipelineId, page, size));
    }

    @GetMapping("/execution/{executionId}")
    public Result<PipelineExecution> getExecution(@PathVariable Long executionId) {
        PipelineExecution execution = pipelineExecutor.getExecution(executionId);
        if (execution == null) {
            return Result.error("执行记录不存在");
        }
        return Result.success(execution);
    }

    @GetMapping("/router/list")
    public Result<List<ModelRouter>> listRouters() {
        return Result.success(routerService.listRouters());
    }

    @GetMapping("/router/active")
    public Result<List<ModelRouter>> getActiveRouters() {
        return Result.success(routerService.getActiveRouters());
    }

    @PostMapping("/router/create")
    public Result<ModelRouter> createRouter(@RequestBody Map<String, Object> body) {
        ModelRouter router = routerService.createRouter(
            (String) body.get("name"),
            (String) body.get("conditionField"),
            (String) body.get("conditionOperator"),
            (String) body.get("conditionValue"),
            (String) body.get("targetModelKey"),
            body.get("priority") != null ? ((Number) body.get("priority")).intValue() : 0
        );
        return Result.success(router);
    }

    @PutMapping("/router/{id}")
    public Result<ModelRouter> updateRouter(@PathVariable Long id, @RequestBody Map<String, Object> body) {
        ModelRouter router = routerService.updateRouter(
            id,
            (String) body.get("name"),
            (String) body.get("conditionField"),
            (String) body.get("conditionOperator"),
            (String) body.get("conditionValue"),
            (String) body.get("targetModelKey"),
            body.get("priority") != null ? ((Number) body.get("priority")).intValue() : null,
            body.get("isActive") != null ? (Boolean) body.get("isActive") : null
        );
        if (router == null) {
            return Result.error("路由不存在");
        }
        return Result.success(router);
    }

    @DeleteMapping("/router/{id}")
    public Result<Void> deleteRouter(@PathVariable Long id) {
        routerService.deleteRouter(id);
        return Result.success(null);
    }

    @PostMapping("/router/route")
    public Result<String> route(@RequestBody Map<String, Object> context) {
        String modelKey = routerService.route(context);
        return Result.success(modelKey);
    }
}
