package com.aimanage.controller;

import com.aimanage.entity.DataLineage;
import com.aimanage.service.DataLineageService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/lineage")
public class DataLineageController {
    private final DataLineageService service;
    
    public DataLineageController(DataLineageService service) {
        this.service = service;
    }
    
    @GetMapping("/list")
    public List<DataLineage> list() { return service.list(); }
    
    @GetMapping("/table/{tableName}")
    public List<DataLineage> byTable(@PathVariable String tableName) {
        return service.findByTable(tableName);
    }
    
    @GetMapping("/graph/{tableName}")
    public Map<String, Object> graph(@PathVariable String tableName) {
        return Map.of(
            "nodes", java.util.List.of(tableName),
            "edges", java.util.List.of()
        );
    }
    
    @PostMapping("/create")
    public DataLineage create(@RequestBody DataLineage lineage) {
        return service.create(lineage);
    }
    
    @PutMapping("/{id}")
    public DataLineage update(@PathVariable Long id, @RequestBody DataLineage data) {
        return service.update(id, data);
    }
    
    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) { service.delete(id); }
}
