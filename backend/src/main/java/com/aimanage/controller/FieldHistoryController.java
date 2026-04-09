package com.aimanage.controller;

import com.aimanage.entity.FieldHistory;
import com.aimanage.service.FieldHistoryService;
import org.springframework.data.domain.Page;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/field-history")
public class FieldHistoryController {
    private final FieldHistoryService service;
    
    public FieldHistoryController(FieldHistoryService service) {
        this.service = service;
    }
    
    @GetMapping("/list")
    public List<FieldHistory> list() { return service.list(); }
    
    @GetMapping("/table/{tableName}/record/{recordId}")
    public List<FieldHistory> byTableAndRecord(@PathVariable String tableName, @PathVariable Long recordId) {
        return service.findByTableAndRecord(tableName, recordId);
    }
    
    @GetMapping("/table/{tableName}")
    public Page<FieldHistory> byTable(@PathVariable String tableName,
                                       @RequestParam(defaultValue = "0") int page,
                                       @RequestParam(defaultValue = "20") int size) {
        return service.findByTable(tableName, page, size);
    }
    
    @GetMapping("/field/{fieldName}")
    public List<FieldHistory> byField(@PathVariable String fieldName) {
        return service.findByFieldName(fieldName);
    }
    
    @PostMapping("/create")
    public FieldHistory create(@RequestBody FieldHistory history) {
        return service.create(history);
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}
