package com.aimanage.service;

import com.aimanage.entity.Workflow;
import com.aimanage.entity.WorkflowTemplate;
import com.aimanage.repository.WorkflowTemplateRepository;
import com.aimanage.repository.WorkflowRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class WorkflowTemplateService {
    
    @Autowired
    private WorkflowTemplateRepository templateRepository;
    
    @Autowired
    private WorkflowRepository workflowRepository;
    
    public static final String STATUS_DRAFT = "DRAFT";
    public static final String STATUS_PUBLISHED = "PUBLISHED";
    
    public List<WorkflowTemplate> listAll() {
        return templateRepository.findAllByOrderByCreatedAtDesc();
    }
    
    public List<WorkflowTemplate> listByCategory(String category) {
        return templateRepository.findByCategoryOrderByCreatedAtDesc(category);
    }
    
    public List<WorkflowTemplate> listByStatus(String status) {
        return templateRepository.findByStatusOrderByCreatedAtDesc(status);
    }
    
    public List<WorkflowTemplate> listBuiltin() {
        return templateRepository.findByBuiltinTrueOrderByCreatedAtDesc();
    }
    
    public Optional<WorkflowTemplate> getById(Long id) {
        return templateRepository.findById(id);
    }
    
    @Transactional
    public WorkflowTemplate create(WorkflowTemplate template) {
        template.setCreatedAt(LocalDateTime.now());
        template.setUpdatedAt(LocalDateTime.now());
        if (template.getBuiltin() == null) {
            template.setBuiltin(false);
        }
        if (template.getStatus() == null) {
            template.setStatus(STATUS_DRAFT);
        }
        return templateRepository.save(template);
    }
    
    @Transactional
    public WorkflowTemplate update(Long id, WorkflowTemplate template) {
        WorkflowTemplate existing = templateRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Template not found: " + id));
        if (template.getName() != null) existing.setName(template.getName());
        if (template.getDescription() != null) existing.setDescription(template.getDescription());
        if (template.getDefinition() != null) existing.setDefinition(template.getDefinition());
        if (template.getCategory() != null) existing.setCategory(template.getCategory());
        if (template.getStatus() != null) existing.setStatus(template.getStatus());
        existing.setUpdatedAt(LocalDateTime.now());
        return templateRepository.save(existing);
    }
    
    @Transactional
    public void delete(Long id) {
        if (!templateRepository.existsById(id)) {
            throw new RuntimeException("Template not found: " + id);
        }
        templateRepository.deleteById(id);
    }
    
    @Transactional
    public Workflow createWorkflowFromTemplate(Long templateId, Long createdBy) {
        WorkflowTemplate template = templateRepository.findById(templateId)
            .orElseThrow(() -> new RuntimeException("Template not found: " + templateId));
        
        if (STATUS_PUBLISHED.equals(template.getStatus()) || Boolean.TRUE.equals(template.getBuiltin())) {
            // Can create workflow from published or builtin templates
        } else {
            throw new RuntimeException("Can only create workflow from published templates");
        }
        
        Workflow workflow = new Workflow();
        workflow.setName(template.getName());
        workflow.setDescription(template.getDescription());
        workflow.setDefinition(template.getDefinition());
        workflow.setStatus(Workflow.STATUS_DRAFT);
        workflow.setTriggerType(Workflow.TRIGGER_MANUAL);
        workflow.setCreatedBy(createdBy);
        workflow.setCreatedAt(LocalDateTime.now());
        workflow.setUpdatedAt(LocalDateTime.now());
        
        return workflowRepository.save(workflow);
    }
    
    @Transactional
    public void initBuiltinTemplates() {
        if (templateRepository.count() > 0) return;
        
        WorkflowTemplate approval = new WorkflowTemplate();
        approval.setName("审批流程模板");
        approval.setDescription("简单的审批流程：提交 → 审批 → 通知");
        approval.setDefinition("{\"nodes\":[{\"nodeId\":\"start\",\"nodeType\":\"TRIGGER\",\"nodeName\":\"触发器\",\"config\":{\"type\":\"manual\"}},{\"nodeId\":\"approval\",\"nodeType\":\"CONDITION\",\"nodeName\":\"审批节点\",\"config\":{\"expression\":\"approved\"}},{\"nodeId\":\"notify\",\"nodeType\":\"NOTIFY\",\"nodeName\":\"通知节点\",\"config\":{\"recipient\":\"\",\"message\":\"审批完成\"}}]}");
        approval.setCategory(WorkflowTemplate.CATEGORY_APPROVAL);
        approval.setBuiltin(true);
        approval.setStatus(STATUS_PUBLISHED);
        approval.setCreatedAt(LocalDateTime.now());
        approval.setUpdatedAt(LocalDateTime.now());
        templateRepository.save(approval);
        
        WorkflowTemplate report = new WorkflowTemplate();
        report.setName("AI 报告生成模板");
        report.setDescription("定时生成 AI 报告并推送");
        report.setDefinition("{\"nodes\":[{\"nodeId\":\"trigger\",\"nodeType\":\"TRIGGER\",\"nodeName\":\"触发器\",\"config\":{\"type\":\"schedule\"}},{\"nodeId\":\"ai\",\"nodeType\":\"AI_REPORT\",\"nodeName\":\"AI报告\",\"config\":{\"prompt\":\"请生成今日数据报告\"}},{\"nodeId\":\"notify\",\"nodeType\":\"NOTIFY\",\"nodeName\":\"推送报告\",\"config\":{\"recipient\":\"\",\"message\":\"报告已生成\"}}]}");
        report.setCategory(WorkflowTemplate.CATEGORY_REPORT);
        report.setBuiltin(true);
        report.setStatus(STATUS_PUBLISHED);
        report.setCreatedAt(LocalDateTime.now());
        report.setUpdatedAt(LocalDateTime.now());
        templateRepository.save(report);
    }
}
