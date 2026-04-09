package com.aimanage.service;

import com.aimanage.entity.FieldHistory;
import com.aimanage.repository.FieldHistoryRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class FieldHistoryService {
    private final FieldHistoryRepository repository;
    
    public FieldHistoryService(FieldHistoryRepository repository) {
        this.repository = repository;
    }
    
    public List<FieldHistory> list() { return repository.findAll(); }
    
    public List<FieldHistory> findByTableAndRecord(String tableName, Long recordId) {
        return repository.findByTableNameAndRecordId(tableName, recordId);
    }
    
    public Page<FieldHistory> findByTable(String tableName, int page, int size) {
        return repository.findByTableName(tableName, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "changedAt")));
    }
    
    public FieldHistory create(FieldHistory history) { return repository.save(history); }
    
    public void delete(Long id) { repository.deleteById(id); }
    
    public List<FieldHistory> findByFieldName(String fieldName) {
        return repository.findByFieldName(fieldName);
    }
}
