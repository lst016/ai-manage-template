package com.aimanage.controller;

import com.aimanage.entity.ImportTask;
import com.aimanage.service.ImportService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.Map;

@RestController
@RequestMapping("/api/import")
public class ImportController {

    @Autowired
    private ImportService importService;

    @PostMapping("/create")
    public ResponseEntity<?> createTask(@RequestBody CreateTaskRequest request) {
        try {
            ImportTask task = importService.createTask(request.getTaskName(), request.getTableName());
            return ResponseEntity.ok(Map.of("success", true, "data", task));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/upload/{taskId}")
    public ResponseEntity<?> uploadFile(@PathVariable Long taskId, @RequestParam("file") MultipartFile file) {
        try {
            ImportTask task = importService.uploadFile(taskId, file);
            return ResponseEntity.ok(Map.of("success", true, "data", task));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/preview/{taskId}")
    public ResponseEntity<?> preview(@PathVariable Long taskId) {
        try {
            ImportService.ImportPreviewResult result = importService.previewFile(taskId);
            return ResponseEntity.ok(Map.of("success", true, "data", result));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/ai-mapping/{taskId}")
    public ResponseEntity<?> aiMapping(@PathVariable Long taskId) {
        try {
            Map<String, String> mapping = importService.recommendMapping(taskId);
            return ResponseEntity.ok(Map.of("success", true, "data", mapping));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/execute/{taskId}")
    public ResponseEntity<?> execute(@PathVariable Long taskId, @RequestBody Map<String, String> body) {
        try {
            importService.executeImport(taskId, body.get("mappingConfig"));
            return ResponseEntity.ok(Map.of("success", true, "message", "导入任务已启动"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @GetMapping("/progress/{taskId}")
    public ResponseEntity<?> progress(@PathVariable Long taskId) {
        return ResponseEntity.ok(Map.of("success", true, "data", Map.of("status", "PROCESSING", "progress", 0)));
    }

    public static class CreateTaskRequest {
        private String taskName;
        private String tableName;
        public String getTaskName() { return taskName; }
        public void setTaskName(String taskName) { this.taskName = taskName; }
        public String getTableName() { return tableName; }
        public void setTableName(String tableName) { this.tableName = tableName; }
    }
}
