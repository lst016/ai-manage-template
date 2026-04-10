package com.aimanage.service;

import com.aimanage.entity.WorkflowCondition;
import com.aimanage.repository.WorkflowConditionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class WorkflowConditionService {
    
    @Autowired
    private WorkflowConditionRepository repository;
    
    public List<Map<String, Object>> listByWorkflow(Long workflowId) {
        return repository.findByWorkflowIdOrderByPriorityAsc(workflowId).stream()
            .map(this::toMap).collect(Collectors.toList());
    }
    
    public Map<String, Object> create(Map<String, Object> params) {
        WorkflowCondition wc = new WorkflowCondition();
        wc.setWorkflowId(params.get("workflowId") != null ? ((Number) params.get("workflowId")).longValue() : null);
        wc.setNodeId(params.get("nodeId") != null ? ((Number) params.get("nodeId")).longValue() : null);
        wc.setConditionName((String) params.get("conditionName"));
        wc.setConditionExpression((String) params.get("conditionExpression"));
        wc.setConditionType((String) params.get("conditionType"));
        if (params.get("priority") != null)
            wc.setPriority(((Number) params.get("priority")).intValue());
        wc.setDescription((String) params.get("description"));
        wc = repository.save(wc);
        return toMap(wc);
    }
    
    public Map<String, Object> update(Long id, Map<String, Object> params) {
        WorkflowCondition wc = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("WorkflowCondition not found: " + id));
        if (params.get("conditionName") != null)
            wc.setConditionName((String) params.get("conditionName"));
        if (params.get("conditionExpression") != null)
            wc.setConditionExpression((String) params.get("conditionExpression"));
        if (params.get("conditionType") != null)
            wc.setConditionType((String) params.get("conditionType"));
        if (params.get("priority") != null)
            wc.setPriority(((Number) params.get("priority")).intValue());
        if (params.get("description") != null)
            wc.setDescription((String) params.get("description"));
        wc.setUpdatedAt(LocalDateTime.now());
        wc = repository.save(wc);
        return toMap(wc);
    }
    
    public void delete(Long id) {
        repository.deleteById(id);
    }
    
    public Map<String, Object> evaluateCondition(Long workflowId, Map<String, Object> context) {
        // Mock: 简单的条件评估
        List<WorkflowCondition> conditions = repository.findByWorkflowIdOrderByPriorityAsc(workflowId);
        Map<String, Object> result = new HashMap<>();
        result.put("workflowId", workflowId);
        result.put("evaluated", conditions.size() > 0);
        result.put("matchedCondition", conditions.isEmpty() ? null : conditions.get(0).getConditionName());
        result.put("context", context);
        return result;
    }
    
    private Map<String, Object> toMap(WorkflowCondition wc) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", wc.getId());
        m.put("workflowId", wc.getWorkflowId());
        m.put("nodeId", wc.getNodeId());
        m.put("conditionName", wc.getConditionName());
        m.put("conditionExpression", wc.getConditionExpression());
        m.put("conditionType", wc.getConditionType());
        m.put("priority", wc.getPriority());
        m.put("description", wc.getDescription());
        m.put("createdAt", wc.getCreatedAt());
        m.put("updatedAt", wc.getUpdatedAt());
        return m;
    }
}
