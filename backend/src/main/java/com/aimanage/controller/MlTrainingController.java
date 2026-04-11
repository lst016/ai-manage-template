package com.aimanage.controller;

import com.aimanage.entity.MlTrainingJob;
import com.aimanage.service.MlTrainingService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/ml-training")
@CrossOrigin(origins = "*")
public class MlTrainingController {

    private final MlTrainingService trainingService;

    public MlTrainingController(MlTrainingService trainingService) {
        this.trainingService = trainingService;
    }

    @GetMapping("/list")
    public Result<Page<MlTrainingJob>> listJobs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String modelType) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<MlTrainingJob> result;
        if (status != null) {
            result = trainingService.listByStatus(MlTrainingJob.JobStatus.valueOf(status.toUpperCase()), pageable);
        } else if (modelType != null) {
            result = trainingService.listByModelType(MlTrainingJob.ModelType.valueOf(modelType.toUpperCase()), pageable);
        } else {
            result = trainingService.listJobs(pageable);
        }
        return Result.success(result);
    }

    @PostMapping("/create")
    public Result<MlTrainingJob> createJob(@RequestBody MlTrainingJob job) {
        MlTrainingJob created = trainingService.createJob(job);
        return Result.success(created);
    }

    @GetMapping("/{id}")
    public Result<MlTrainingJob> getJob(@PathVariable Long id) {
        try {
            return Result.success(trainingService.getJob(id));
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

    @PutMapping("/{id}")
    public Result<MlTrainingJob> updateJob(@PathVariable Long id, @RequestBody MlTrainingJob job) {
        try {
            return Result.success(trainingService.updateJob(id, job));
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

    @DeleteMapping("/{id}")
    public Result<Void> deleteJob(@PathVariable Long id) {
        try {
            trainingService.deleteJob(id);
            return Result.success(null);
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/start")
    public Result<MlTrainingJob> startJob(@PathVariable Long id) {
        try {
            return Result.success(trainingService.startJob(id));
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

    @PostMapping("/{id}/stop")
    public Result<MlTrainingJob> stopJob(@PathVariable Long id) {
        try {
            return Result.success(trainingService.stopJob(id));
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }

    @GetMapping("/stats")
    public Result<Map<String, Object>> getStats() {
        return Result.success(trainingService.getStats());
    }
}
