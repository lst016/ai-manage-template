package com.aimanage.controller;

import com.aimanage.entity.MlModel;
import com.aimanage.service.MlModelService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/ml-model")
@CrossOrigin(origins = "*")
public class MlModelController {

    private final MlModelService modelService;

    public MlModelController(MlModelService modelService) {
        this.modelService = modelService;
    }

    @GetMapping("/list")
    public Result<Page<MlModel>> listModels(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return Result.success(modelService.listModels(pageable));
    }

    @PostMapping("/create")
    public Result<MlModel> createModel(@RequestBody MlModel model) {
        MlModel created = modelService.createModel(model);
        return Result.success(created);
    }

    @GetMapping("/{id}")
    public Result<MlModel> getModel(@PathVariable Long id) {
        try {
            return Result.success(modelService.getModel(id));
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/job/{jobId}")
    public Result<List<MlModel>> getModelsByJob(@PathVariable Long jobId) {
        return Result.success(modelService.listByJobId(jobId));
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteModel(@PathVariable Long id) {
        try {
            modelService.deleteModel(id);
            return Result.success(null);
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }
}
