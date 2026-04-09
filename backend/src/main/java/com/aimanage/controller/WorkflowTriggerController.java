package com.aimanage.controller;

import com.aimanage.entity.WorkflowTrigger;
import com.aimanage.entity.WorkflowTriggerLog;
import com.aimanage.service.WorkflowTriggerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/workflow-trigger")
@RequiredArgsConstructor
public class WorkflowTriggerController {

    private final WorkflowTriggerService service;

    @GetMapping("/list")
    public ResponseEntity<List<WorkflowTrigger>> list() {
        return ResponseEntity.ok(service.list());
    }

    @PostMapping("/create")
    public ResponseEntity<WorkflowTrigger> create(@RequestBody WorkflowTrigger trigger) {
        return ResponseEntity.ok(service.create(trigger));
    }

    @PutMapping("/{id}")
    public ResponseEntity<WorkflowTrigger> update(@PathVariable Long id, @RequestBody WorkflowTrigger trigger) {
        return ResponseEntity.ok(service.update(id, trigger));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        service.delete(id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/{id}/test")
    public ResponseEntity<Map<String, Object>> test(@PathVariable Long id) {
        WorkflowTriggerLog log = service.fireTrigger(id);
        Map<String, Object> result = new HashMap<>();
        result.put("success", "SUCCESS".equals(log.getResult()));
        result.put("log", log);
        return ResponseEntity.ok(result);
    }

    @GetMapping("/{id}/logs")
    public ResponseEntity<List<WorkflowTriggerLog>> logs(@PathVariable Long id) {
        return ResponseEntity.ok(service.getLogs(id));
    }
}
