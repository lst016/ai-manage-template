package com.aimanage.service;

import com.aimanage.entity.Workflow;
import com.aimanage.entity.WorkflowExecution;
import com.aimanage.entity.WorkflowNodeLog;
import com.aimanage.executor.WorkflowExecutor;
import com.aimanage.repository.WorkflowExecutionRepository;
import com.aimanage.repository.WorkflowNodeLogRepository;
import com.aimanage.repository.WorkflowRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class WorkflowService {
    
    @Autowired
    private WorkflowRepository workflowRepository;
    
    @Autowired
    private WorkflowExecutionRepository executionRepository;
    
    @Autowired
    private WorkflowNodeLogRepository nodeLogRepository;
    
    @Autowired
    private WorkflowExecutor workflowExecutor;
    
    public Page<Workflow> listWorkflows(Pageable pageable) {
        return workflowRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
    
    public Optional<Workflow> getWorkflow(Long id) {
        return workflowRepository.findById(id);
    }
    
    @Transactional
    public Workflow createWorkflow(Workflow workflow) {
        workflow.setCreatedAt(LocalDateTime.now());
        workflow.setUpdatedAt(LocalDateTime.now());
        if (workflow.getStatus() == null) {
            workflow.setStatus(Workflow.STATUS_DRAFT);
        }
        if (workflow.getTriggerType() == null) {
            workflow.setTriggerType(Workflow.TRIGGER_MANUAL);
        }
        return workflowRepository.save(workflow);
    }
    
    @Transactional
    public Workflow updateWorkflow(Long id, Workflow workflow) {
        Workflow existing = workflowRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Workflow not found: " + id));
        
        if (workflow.getName() != null) {
            existing.setName(workflow.getName());
        }
        if (workflow.getDescription() != null) {
            existing.setDescription(workflow.getDescription());
        }
        if (workflow.getDefinition() != null) {
            existing.setDefinition(workflow.getDefinition());
        }
        if (workflow.getStatus() != null) {
            existing.setStatus(workflow.getStatus());
        }
        if (workflow.getTriggerType() != null) {
            existing.setTriggerType(workflow.getTriggerType());
        }
        existing.setUpdatedAt(LocalDateTime.now());
        
        return workflowRepository.save(existing);
    }
    
    @Transactional
    public void deleteWorkflow(Long id) {
        if (!workflowRepository.existsById(id)) {
            throw new RuntimeException("Workflow not found: " + id);
        }
        workflowRepository.deleteById(id);
    }
    
    @Transactional
    public WorkflowExecution executeWorkflow(Long workflowId, Long triggeredBy) {
        Workflow workflow = workflowRepository.findById(workflowId)
            .orElseThrow(() -> new RuntimeException("Workflow not found: " + workflowId));
        
        // Create execution record
        WorkflowExecution execution = new WorkflowExecution();
        execution.setWorkflowId(workflowId);
        execution.setStatus(WorkflowExecution.STATUS_PENDING);
        execution.setTriggerType(WorkflowExecution.TRIGGER_MANUAL);
        execution.setTriggeredBy(triggeredBy);
        execution.setCreatedAt(LocalDateTime.now());
        execution = executionRepository.save(execution);
        
        // Execute asynchronously via the executor
        try {
            workflowExecutor.execute(execution.getId());
        } catch (Exception e) {
            // Execution will be marked as failed by the executor
            // Just log here for now
        }
        
        return execution;
    }
    
    public Page<WorkflowExecution> getExecutions(Long workflowId, Pageable pageable) {
        return executionRepository.findByWorkflowIdOrderByCreatedAtDesc(workflowId, pageable);
    }
    
    public Optional<WorkflowExecution> getExecutionDetail(Long execId) {
        return executionRepository.findById(execId);
    }
    
    public List<WorkflowNodeLog> getNodeLogs(Long execId) {
        return nodeLogRepository.findByExecutionIdOrderByStartedAtAsc(execId);
    }
}
