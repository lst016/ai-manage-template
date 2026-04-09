package com.aimanage.service;

import com.aimanage.entity.DataLineage;
import com.aimanage.repository.DataLineageRepository;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class DataLineageService {
    private final DataLineageRepository repository;
    
    public DataLineageService(DataLineageRepository repository) {
        this.repository = repository;
    }
    
    public List<DataLineage> list() { return repository.findAll(); }
    
    public List<DataLineage> findByTable(String tableName) {
        return repository.findBySourceTableOrTargetTable(tableName, tableName);
    }
    
    public DataLineage create(DataLineage lineage) { return repository.save(lineage); }
    
    public DataLineage update(Long id, DataLineage data) {
        DataLineage existing = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Lineage not found: " + id));
        existing.setSourceTable(data.getSourceTable());
        existing.setSourceField(data.getSourceField());
        existing.setTargetTable(data.getTargetTable());
        existing.setTargetField(data.getTargetField());
        existing.setRelationType(data.getRelationType());
        existing.setPipelineId(data.getPipelineId());
        existing.setDescription(data.getDescription());
        return repository.save(existing);
    }
    
    public void delete(Long id) { repository.deleteById(id); }
    
    public List<Map<String, Object>> getLineageGraph(String tableName) {
        List<DataLineage> lineages = findByTable(tableName);
        Set<String> nodes = new LinkedHashSet<>();
        List<Map<String, Object>> edges = new ArrayList<>();
        nodes.add(tableName);
        
        for (DataLineage l : lineages) {
            nodes.add(l.getSourceTable());
            nodes.add(l.getTargetTable());
            edges.add(Map.of(
                "source", l.getSourceTable(),
                "target", l.getTargetTable(),
                "type", l.getRelationType()
            ));
        }
        
        return List.of(
            Map.of("nodes", new ArrayList<>(nodes)),
            Map.of("edges", edges)
        );
    }
}
