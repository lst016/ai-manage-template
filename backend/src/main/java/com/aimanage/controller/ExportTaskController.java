package com.aimanage.controller;

import com.aimanage.entity.ExportTask;
import com.aimanage.service.ExportTaskService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.net.MalformedURLException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/export")
public class ExportTaskController {
    
    @Autowired
    private ExportTaskService exportTaskService;
    
    @Value("${app.export.path:./exports}")
    private String exportPath;
    
    @GetMapping("/list")
    public Result<List<ExportTask>> list() {
        return Result.success(exportTaskService.list());
    }
    
    @PostMapping("/create")
    public Result<ExportTask> create(@RequestBody ExportTask task) {
        return Result.success(exportTaskService.create(task));
    }
    
    @GetMapping("/download/{id}")
    public ResponseEntity<Resource> download(@PathVariable Long id) {
        ExportTask task = exportTaskService.list().stream()
            .filter(t -> t.getId().equals(id))
            .findFirst().orElse(null);
        
        if (task == null || task.getFilePath() == null) {
            return ResponseEntity.notFound().build();
        }
        
        try {
            Path filePath = Paths.get(task.getFilePath());
            Resource resource = new UrlResource(filePath.toUri());
            
            if (resource.exists() && resource.isReadable()) {
                String contentType = "application/octet-stream";
                if ("csv".equals(task.getFileType())) {
                    contentType = "text/csv";
                } else if ("xlsx".equals(task.getFileType())) {
                    contentType = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
                }
                
                return ResponseEntity.ok()
                    .contentType(MediaType.parseMediaType(contentType))
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + task.getTaskName() + "." + task.getFileType() + "\"")
                    .body(resource);
            } else {
                return ResponseEntity.notFound().build();
            }
        } catch (MalformedURLException e) {
            return ResponseEntity.internalServerError().build();
        }
    }
    
    @DeleteMapping("/{id}")
    public Result<Void> delete(@PathVariable Long id) {
        ExportTask task = exportTaskService.list().stream()
            .filter(t -> t.getId().equals(id))
            .findFirst().orElse(null);
        if (task != null) {
            exportTaskService.list().remove(task);
        }
        return Result.success(null);
    }
}
