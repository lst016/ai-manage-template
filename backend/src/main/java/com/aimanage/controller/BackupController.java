package com.aimanage.controller;

import com.aimanage.service.BackupService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/backup")
public class BackupController {
    
    @Autowired
    private BackupService backupService;
    
    @GetMapping("/snapshot/list")
    public Result<List<Map<String, Object>>> listSnapshots() {
        return Result.success(backupService.listSnapshots());
    }
    
    @PostMapping("/snapshot/create")
    public Result<Map<String, Object>> createSnapshot(@RequestBody Map<String, Object> params) {
        return Result.success(backupService.createSnapshot(params));
    }
    
    @GetMapping("/snapshot/{id}")
    public Result<Map<String, Object>> getSnapshot(@PathVariable Long id) {
        return Result.success(backupService.getSnapshot(id));
    }
    
    @PostMapping("/replicate")
    public Result<Map<String, Object>> replicate(@RequestBody Map<String, Object> params) {
        Long snapshotId = ((Number) params.get("snapshotId")).longValue();
        return Result.success(backupService.replicateSnapshot(snapshotId, params));
    }
    
    @GetMapping("/replication/list")
    public Result<List<Map<String, Object>>> listReplications(@RequestParam Long snapshotId) {
        return Result.success(backupService.listReplications(snapshotId));
    }
}
