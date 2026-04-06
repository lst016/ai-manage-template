package com.aimanage.controller;

import com.aimanage.entity.ScheduledJob;
import com.aimanage.service.ScheduledJobService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/job")
public class ScheduledJobController {
    
    @Autowired
    private ScheduledJobService scheduledJobService;
    
    @GetMapping("/list")
    public Result<List<ScheduledJob>> list() {
        return Result.success(scheduledJobService.list());
    }
    
    @PostMapping("/create")
    public Result<ScheduledJob> create(@RequestBody ScheduledJob job) {
        return Result.success(scheduledJobService.create(job));
    }
    
    @PutMapping("/{id}")
    public Result<ScheduledJob> update(@PathVariable Long id, @RequestBody ScheduledJob job) {
        job.setId(id);
        return Result.success(scheduledJobService.update(job));
    }
    
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        scheduledJobService.delete(id);
        return Result.success(null);
    }
    
    @PostMapping("/{id}/toggle")
    public Result<ScheduledJob> toggle(@PathVariable Long id) {
        return Result.success(scheduledJobService.toggle(id));
    }
}
