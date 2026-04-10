package com.aimanage.service;

import com.aimanage.entity.AlertEvent;
import com.aimanage.repository.AlertEventRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

/**
 * 告警事件服务 - 告警事件管理
 */
@Service
public class AlertEventService {
    private static final Logger log = LoggerFactory.getLogger(AlertEventService.class);

    
    @Autowired
    private AlertEventRepository eventRepository;
    
    // ==================== 事件查询 ====================
    
    public Page<AlertEvent> getEvents(Pageable pageable) {
        return eventRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
    
    public List<AlertEvent> getEventsByRule(Long ruleId) {
        return eventRepository.findByRuleId(ruleId);
    }
    
    public Page<AlertEvent> getEventsByStatus(String status, Pageable pageable) {
        return eventRepository.findByStatus(status, pageable);
    }
    
    public AlertEvent getEventById(Long id) {
        return eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("告警事件不存在: " + id));
    }
    
    public long getCountByStatus(String status) {
        return eventRepository.countByStatus(status);
    }
    
    // ==================== 事件操作 ====================
    
    public AlertEvent acknowledgeEvent(Long id, Long acknowledgedBy) {
        AlertEvent event = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("告警事件不存在: " + id));
        
        if (!"FIRING".equals(event.getStatus())) {
            throw new IllegalStateException("只能确认触发中的告警");
        }
        
        event.setStatus("ACKNOWLEDGED");
        event.setAcknowledgedAt(LocalDateTime.now());
        event.setAcknowledgedBy(acknowledgedBy);
        
        log.info("告警已确认: id={}, by={}", id, acknowledgedBy);
        return eventRepository.save(event);
    }
    
    public AlertEvent resolveEvent(Long id) {
        AlertEvent event = eventRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("告警事件不存在: " + id));
        
        if ("RESOLVED".equals(event.getStatus())) {
            throw new IllegalStateException("告警已经解决");
        }
        
        event.setStatus("RESOLVED");
        event.setResolvedAt(LocalDateTime.now());
        
        if (event.getAcknowledgedAt() == null) {
            event.setAcknowledgedAt(LocalDateTime.now());
            event.setAcknowledgedBy(0L);
        }
        
        log.info("告警已解决: id={}", id);
        return eventRepository.save(event);
    }
    
    public void deleteEvent(Long id) {
        if (!eventRepository.existsById(id)) {
            throw new IllegalArgumentException("告警事件不存在: " + id);
        }
        eventRepository.deleteById(id);
        log.info("告警已删除: id={}", id);
    }
    
    // ==================== 统计 ====================
    
    public long getTotalCount() {
        return eventRepository.count();
    }
    
    public long getFiringCount() {
        return eventRepository.countByStatus("FIRING");
    }
    
    public long getAcknowledgedCount() {
        return eventRepository.countByStatus("ACKNOWLEDGED");
    }
    
    public long getResolvedCount() {
        return eventRepository.countByStatus("RESOLVED");
    }
}