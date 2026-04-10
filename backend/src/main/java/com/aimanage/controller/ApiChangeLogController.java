package com.aimanage.controller;

import com.aimanage.entity.ApiChangeLog;
import com.aimanage.service.ApiChangeLogService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/change-log")
@CrossOrigin(origins = "*")
public class ApiChangeLogController {
    
    @Autowired
    private ApiChangeLogService changeLogService;
    
    @GetMapping("/list")
    public Page<ApiChangeLog> listChangeLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String apiPath,
            @RequestParam(required = false) String changeType) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        
        if (apiPath != null && !apiPath.isEmpty()) {
            return changeLogService.listByApiPath(apiPath, pageRequest);
        }
        if (changeType != null && !changeType.isEmpty()) {
            return changeLogService.listByChangeType(changeType, pageRequest);
        }
        return changeLogService.listChangeLogs(pageRequest);
    }
    
    @GetMapping("/breaking")
    public Page<ApiChangeLog> listBreakingChanges(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return changeLogService.listBreakingChanges(PageRequest.of(page, size));
    }
    
    @PostMapping("/create")
    public Map<String, Object> createChangeLog(@RequestBody ApiChangeLog changeLog) {
        ApiChangeLog created = changeLogService.createChangeLog(changeLog);
        return Map.of("success", true, "id", created.getId(), "changeLog", created);
    }
    
    @PutMapping("/{id}")
    public Map<String, Object> updateChangeLog(@PathVariable Long id, @RequestBody ApiChangeLog changeLog) {
        ApiChangeLog updated = changeLogService.updateChangeLog(id, changeLog);
        return Map.of("success", true, "changeLog", updated);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> deleteChangeLog(@PathVariable Long id) {
        changeLogService.deleteChangeLog(id);
        return Map.of("success", true);
    }
    
    @GetMapping("/history/{apiPath}")
    public List<ApiChangeLog> getChangeHistory(@PathVariable String apiPath) {
        return changeLogService.getChangeHistory(apiPath);
    }
    
    @GetMapping("/latest/{apiPath}")
    public ApiChangeLog getLatestChange(@PathVariable String apiPath) {
        return changeLogService.getLatestChange(apiPath);
    }
    
    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return changeLogService.getChangeLogStats();
    }
}
