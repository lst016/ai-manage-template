package com.aimanage.controller;

import com.aimanage.entity.DataPipeline;
import com.aimanage.entity.PipelineNode;
import com.aimanage.service.DataPipelineService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/pipeline")
@CrossOrigin(origins = "*")
public class DataPipelineController {

    @Autowired
    private DataPipelineService pipelineService;

    @GetMapping("/list")
    public Result<List<DataPipeline>> list() {
        return Result.success(pipelineService.list());
    }

    @GetMapping("/{id}")
    public Result<DataPipeline> getById(@PathVariable Long id) {
        return pipelineService.getById(id)
                .map(pipeline -> Result.success(pipeline))
                .orElse(Result.error("Pipeline not found"));
    }

    @PostMapping("/create")
    public Result<DataPipeline> create(@RequestBody DataPipeline pipeline) {
        DataPipeline created = pipelineService.create(pipeline);
        return Result.success(created);
    }

    @PutMapping("/{id}")
    public Result<DataPipeline> update(@PathVariable Long id, @RequestBody DataPipeline pipeline) {
        pipeline.setId(id);
        DataPipeline updated = pipelineService.update(pipeline);
        return updated != null ? Result.success(updated) : Result.error("Update failed");
    }

    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        pipelineService.delete(id);
        return Result.success(null);
    }

    @PostMapping("/{id}/execute")
    public Result<Map<String, Object>> execute(@PathVariable Long id) {
        Map<String, Object> result = pipelineService.execute(id);
        if ((Boolean) result.get("success")) {
            return Result.success(result);
        } else {
            return Result.error((String) result.get("message"));
        }
    }

    @GetMapping("/{id}/nodes")
    public Result<List<PipelineNode>> getNodes(@PathVariable Long id) {
        List<PipelineNode> nodes = pipelineService.getNodesByPipelineId(id);
        return Result.success(nodes);
    }

    @PostMapping("/{id}/node")
    public Result<PipelineNode> addNode(@PathVariable Long id, @RequestBody PipelineNode node) {
        PipelineNode created = pipelineService.addNode(id, node);
        return created != null ? Result.success(created) : Result.error("Add node failed");
    }

    @PutMapping("/node/{nodeId}")
    public Result<PipelineNode> updateNode(@PathVariable Long nodeId, @RequestBody PipelineNode node) {
        node.setId(nodeId);
        PipelineNode updated = pipelineService.updateNode(node);
        return updated != null ? Result.success(updated) : Result.error("Update node failed");
    }

    @DeleteMapping("/node/{nodeId}")
    public Result<Void> deleteNode(@PathVariable Long nodeId) {
        pipelineService.deleteNode(nodeId);
        return Result.success(null);
    }
}
