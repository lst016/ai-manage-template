package com.aimanage.service;

import com.aimanage.entity.AlertEvent;
import com.aimanage.entity.AlertRule;
import com.aimanage.entity.MetricDefinition;
import com.aimanage.repository.AlertEventRepository;
import com.aimanage.repository.AlertRuleRepository;
import com.aimanage.repository.MetricDefinitionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * 可观测性服务 - 指标CRUD + 告警评估引擎
 */
@Service
public class ObservabilityService {
    private static final Logger log = LoggerFactory.getLogger(ObservabilityService.class);

    
    @Autowired
    private MetricDefinitionRepository metricRepository;
    
    @Autowired
    private AlertRuleRepository alertRuleRepository;
    
    @Autowired
    private AlertEventRepository alertEventRepository;
    
    // ==================== 指标管理 ====================
    
    public List<MetricDefinition> getMetrics() {
        return metricRepository.findAll();
    }
    
    public MetricDefinition getMetricById(Long id) {
        return metricRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("指标不存在: " + id));
    }
    
    public MetricDefinition createMetric(MetricDefinition metric) {
        if (metricRepository.existsByMetricKey(metric.getMetricKey())) {
            throw new IllegalArgumentException("指标Key已存在: " + metric.getMetricKey());
        }
        log.info("创建指标: {} ({})", metric.getName(), metric.getMetricKey());
        return metricRepository.save(metric);
    }
    
    public MetricDefinition updateMetric(Long id, MetricDefinition metric) {
        MetricDefinition existing = metricRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("指标不存在: " + id));
        
        existing.setName(metric.getName());
        existing.setDescription(metric.getDescription());
        existing.setMetricType(metric.getMetricType());
        existing.setUnit(metric.getUnit());
        existing.setThresholds(metric.getThresholds());
        existing.setAggregation(metric.getAggregation());
        existing.setTags(metric.getTags());
        existing.setEnabled(metric.getEnabled());
        
        log.info("更新指标: {}", id);
        return metricRepository.save(existing);
    }
    
    public void deleteMetric(Long id) {
        log.info("删除指标: {}", id);
        metricRepository.deleteById(id);
    }
    
    public Optional<MetricDefinition> findByMetricKey(String metricKey) {
        return metricRepository.findByMetricKey(metricKey);
    }
    
    // ==================== 告警规则管理 ====================
    
    public List<AlertRule> getAlertRules() {
        return alertRuleRepository.findAll();
    }
    
    public AlertRule getAlertRuleById(Long id) {
        return alertRuleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("告警规则不存在: " + id));
    }
    
    public AlertRule createAlertRule(AlertRule rule) {
        if (alertRuleRepository.existsByAlertKey(rule.getAlertKey())) {
            throw new IllegalArgumentException("告警Key已存在: " + rule.getAlertKey());
        }
        log.info("创建告警规则: {} ({})", rule.getName(), rule.getAlertKey());
        return alertRuleRepository.save(rule);
    }
    
    public AlertRule updateAlertRule(Long id, AlertRule rule) {
        AlertRule existing = alertRuleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("告警规则不存在: " + id));
        
        existing.setName(rule.getName());
        existing.setMetricKey(rule.getMetricKey());
        existing.setConditionType(rule.getConditionType());
        existing.setThresholdValue(rule.getThresholdValue());
        existing.setSeverity(rule.getSeverity());
        existing.setEnabled(rule.getEnabled());
        existing.setEvaluationInterval(rule.getEvaluationInterval());
        existing.setNotificationChannelIds(rule.getNotificationChannelIds());
        existing.setDescription(rule.getDescription());
        
        log.info("更新告警规则: {}", id);
        return alertRuleRepository.save(existing);
    }
    
    public void deleteAlertRule(Long id) {
        log.info("删除告警规则: {}", id);
        alertRuleRepository.deleteById(id);
    }
    
    public AlertRule toggleAlertRule(Long id, Boolean enabled) {
        AlertRule rule = alertRuleRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("告警规则不存在: " + id));
        rule.setEnabled(enabled);
        return alertRuleRepository.save(rule);
    }
    
    // ==================== 告警评估引擎 ====================
    
    /**
     * 评估所有匹配规则的指标，返回触发的告警列表
     */
    public List<AlertEvent> evaluateAlerts(String metricKey, Double value) {
        List<AlertEvent> triggeredEvents = new ArrayList<>();
        List<AlertRule> matchingRules = alertRuleRepository.findByMetricKey(metricKey);
        
        for (AlertRule rule : matchingRules) {
            if (Boolean.TRUE.equals(rule.getEnabled())) {
                AlertEvent event = evaluateAlertRule(rule, value);
                if (event != null) {
                    triggeredEvents.add(event);
                }
            }
        }
        
        log.info("评估指标 {} = {}，触发 {} 个告警", metricKey, value, triggeredEvents.size());
        return triggeredEvents;
    }
    
    /**
     * 评估单条告警规则
     * @return 如果触发则返回AlertEvent，否则返回null
     */
    public AlertEvent evaluateAlertRule(AlertRule rule, Double value) {
        boolean isTriggered = checkCondition(value, rule.getConditionType(), rule.getThresholdValue().doubleValue());
        
        if (isTriggered) {
            // 检查冷却期
            if (isInCooldown(rule)) {
                log.debug("规则 {} 处于冷却期，跳过", rule.getName());
                return null;
            }
            
            // 创建告警事件
            AlertEvent event = new AlertEvent();
            event.setRuleId(rule.getId());
            event.setRuleName(rule.getName());
            event.setMetricKey(rule.getMetricKey());
            event.setCurrentValue(value);
            event.setThresholdValue(rule.getThresholdValue().doubleValue());
            event.setSeverity(rule.getSeverity().name());
            event.setStatus("FIRING");
            event.setMessage(buildAlertMessage(rule, value));
            
            log.warn("告警触发: {} (severity={}, value={}, threshold={})", 
                    rule.getName(), rule.getSeverity(), value, rule.getThresholdValue());
            
            return alertEventRepository.save(event);
        }
        
        return null;
    }
    
    /**
     * 检查条件是否满足
     */
    private boolean checkCondition(Double value, String condition, Double threshold) {
        if (value == null || threshold == null) {
            return false;
        }
        
        switch (condition) {
            case "GT":  return value > threshold;
            case "GTE": return value >= threshold;
            case "LT":  return value < threshold;
            case "LTE": return value <= threshold;
            case "EQ":  return value.equals(threshold);
            case "NEQ": return !value.equals(threshold);
            default:    return false;
        }
    }
    
    /**
     * 检查规则是否处于冷却期
     */
    private boolean isInCooldown(AlertRule rule) {
        if (rule.getEvaluationInterval() == null || rule.getEvaluationInterval() <= 0) {
            return false;
        }
        
        LocalDateTime cooldownStart = LocalDateTime.now().minusMinutes(rule.getEvaluationInterval());
        List<AlertEvent> recentEvents = alertEventRepository
                .findByStatusAndCreatedAtAfter(
                        "FIRING", 
                        cooldownStart);
        
        return recentEvents.stream()
                .anyMatch(e -> e.getRuleId().equals(rule.getId()));
    }
    
    private String buildAlertMessage(AlertRule rule, Double currentValue) {
        return String.format("[%s] %s - %s %s %s (current: %s)",
                rule.getSeverity(), rule.getName(), rule.getMetricKey(),
                rule.getConditionType(), rule.getThresholdValue(), currentValue);
    }
}
