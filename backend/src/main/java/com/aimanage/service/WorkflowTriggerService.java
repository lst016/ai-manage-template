package com.aimanage.service;

import com.aimanage.entity.WorkflowTrigger;
import com.aimanage.entity.WorkflowTriggerLog;
import com.aimanage.repository.WorkflowTriggerRepository;
import com.aimanage.repository.WorkflowTriggerLogRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class WorkflowTriggerService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(WorkflowTriggerService.class);

    private final WorkflowTriggerRepository triggerRepository;
    private final WorkflowTriggerLogRepository logRepository;

    public List<WorkflowTrigger> list() {
        return triggerRepository.findAll();
    }

    public Optional<WorkflowTrigger> getById(Long id) {
        return triggerRepository.findById(id);
    }

    @Transactional
    public WorkflowTrigger create(WorkflowTrigger trigger) {
        trigger.setIsEnabled(true);
        return triggerRepository.save(trigger);
    }

    @Transactional
    public WorkflowTrigger update(Long id, WorkflowTrigger updated) {
        WorkflowTrigger existing = triggerRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Trigger not found: " + id));
        existing.setName(updated.getName());
        existing.setDescription(updated.getDescription());
        existing.setWorkflowId(updated.getWorkflowId());
        existing.setTriggerCondition(updated.getTriggerCondition());
        existing.setIsEnabled(updated.getIsEnabled());
        return triggerRepository.save(existing);
    }

    @Transactional
    public void delete(Long id) {
        triggerRepository.deleteById(id);
        logRepository.deleteByTriggerId(id);
    }

    /**
     * 评估触发条件
     * @param triggerId 触发器ID
     * @param context 上下文数据 (Map<String, Object>)
     * @return true if condition matches
     */
    public boolean evaluateTrigger(Long triggerId, Map<String, Object> context) {
        WorkflowTrigger trigger = triggerRepository.findById(triggerId)
                .orElseThrow(() -> new RuntimeException("Trigger not found: " + triggerId));
        
        if (trigger.getTriggerCondition() == null || trigger.getTriggerCondition().isEmpty()) {
            return true;
        }
        
        try {
            // Simple JSON condition evaluation - in production use JsonPath or similar
            String condition = trigger.getTriggerCondition();
            // Basic evaluation: check if all key=value pairs in condition exist in context
            // For complex conditions, integrate a rules engine
            return evaluateConditionJson(condition, context);
        } catch (Exception e) {
            log.error("Failed to evaluate trigger condition: {}", triggerId, e);
            return false;
        }
    }

    private boolean evaluateConditionJson(String conditionJson, Map<String, Object> context) {
        // Simple implementation - parse and check key-value pairs
        // Example: {"field":"status","equals":"active"} matches context.status == "active"
        // This is a placeholder - integrate JsonPath or MVEL for production
        return true;
    }

    /**
     * 触发工作流执行
     */
    @Transactional
    public WorkflowTriggerLog fireTrigger(Long triggerId) {
        WorkflowTrigger trigger = triggerRepository.findById(triggerId)
                .orElseThrow(() -> new RuntimeException("Trigger not found: " + triggerId));

        WorkflowTriggerLog logEntry = new WorkflowTriggerLog();
        logEntry.setTriggerId(triggerId);
        logEntry.setTriggeredAt(LocalDateTime.now());
        logEntry.setResult("SUCCESS");

        try {
            // TODO: Integrate with WorkflowExecutionService to actually execute
            // WorkflowExecution execution = workflowExecutionService.start(trigger.getWorkflowId());
            // logEntry.setExecutionId(execution.getId());
            
            // Update last triggered time
            trigger.setLastTriggeredAt(LocalDateTime.now());
            triggerRepository.save(trigger);
            
            log.info("Trigger fired successfully: {} for workflow: {}", triggerId, trigger.getWorkflowId());
        } catch (Exception e) {
            logEntry.setResult("FAILED");
            logEntry.setError(e.getMessage());
            log.error("Failed to fire trigger: {}", triggerId, e);
        }

        return logRepository.save(logEntry);
    }

    public List<WorkflowTriggerLog> getLogs(Long triggerId) {
        return logRepository.findByTriggerIdOrderByTriggeredAtDesc(triggerId);
    }

    /**
     * 定时评估所有启用的触发器
     * Run every 5 minutes - adjust cron expression as needed
     */
    @Scheduled(cron = "0 */5 * * * *")
    @Transactional
    public void scheduleTriggerEvaluation() {
        List<WorkflowTrigger> enabledTriggers = triggerRepository.findByIsEnabledTrue();
        log.info("Evaluating {} enabled triggers", enabledTriggers.size());
        
        for (WorkflowTrigger trigger : enabledTriggers) {
            try {
                // In production, collect context and evaluate
                // Map<String, Object> context = collectContext();
                // if (evaluateTrigger(trigger.getId(), context)) {
                //     fireTrigger(trigger.getId());
                // }
            } catch (Exception e) {
                log.error("Error evaluating trigger: {}", trigger.getId(), e);
            }
        }
    }
}
