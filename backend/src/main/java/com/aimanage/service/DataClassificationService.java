package com.aimanage.service;

import com.aimanage.entity.DataClassification;
import com.aimanage.entity.DataSensitivityLabel;
import com.aimanage.repository.DataClassificationRepository;
import com.aimanage.repository.DataSensitivityLabelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class DataClassificationService {
    
    @Autowired
    private DataClassificationRepository repository;
    
    @Autowired
    private DataSensitivityLabelRepository labelRepository;
    
    public List<Map<String, Object>> listClassifications(Long tenantId) {
        List<DataClassification> list = repository.findByTenantId(tenantId);
        return list.stream().map(this::toMap).collect(Collectors.toList());
    }
    
    public Map<String, Object> createClassification(Map<String, Object> params) {
        DataClassification dc = new DataClassification();
        dc.setTableName((String) params.get("tableName"));
        dc.setColumnName((String) params.get("columnName"));
        dc.setSensitivityLevel((String) params.get("sensitivityLevel"));
        dc.setLabel((String) params.get("label"));
        dc.setDescription((String) params.get("description"));
        dc.setTenantId(params.get("tenantId") != null ? ((Number) params.get("tenantId")).longValue() : 0L);
        dc = repository.save(dc);
        return toMap(dc);
    }
    
    public Map<String, Object> updateClassification(Long id, Map<String, Object> params) {
        DataClassification dc = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Classification not found: " + id));
        if (params.get("sensitivityLevel") != null)
            dc.setSensitivityLevel((String) params.get("sensitivityLevel"));
        if (params.get("label") != null)
            dc.setLabel((String) params.get("label"));
        if (params.get("description") != null)
            dc.setDescription((String) params.get("description"));
        dc.setUpdatedAt(LocalDateTime.now());
        dc = repository.save(dc);
        return toMap(dc);
    }
    
    public void deleteClassification(Long id) {
        repository.deleteById(id);
    }
    
    public List<Map<String, Object>> scanSensitiveFields(String tableName) {
        // Mock: 扫描返回常见敏感字段
        List<Map<String, Object>> results = new ArrayList<>();
        String[] commonSensitive = {"password", "email", "phone", "id_card", "bank_card", "address"};
        for (String field : commonSensitive) {
            Map<String, Object> item = new HashMap<>();
            item.put("columnName", field);
            item.put("suggestedLevel", "CONFIDENTIAL");
            item.put("reason", "Common sensitive field pattern");
            results.add(item);
        }
        return results;
    }
    
    public List<Map<String, Object>> listLabels() {
        return labelRepository.findAllByOrderBySortOrderAsc().stream().map(label -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", label.getId());
            m.put("labelName", label.getLabelName());
            m.put("labelColor", label.getLabelColor());
            m.put("description", label.getDescription());
            m.put("sortOrder", label.getSortOrder());
            return m;
        }).collect(Collectors.toList());
    }
    
    private Map<String, Object> toMap(DataClassification dc) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", dc.getId());
        m.put("tableName", dc.getTableName());
        m.put("columnName", dc.getColumnName());
        m.put("sensitivityLevel", dc.getSensitivityLevel());
        m.put("label", dc.getLabel());
        m.put("description", dc.getDescription());
        m.put("tenantId", dc.getTenantId());
        m.put("createdAt", dc.getCreatedAt());
        m.put("updatedAt", dc.getUpdatedAt());
        return m;
    }
}
