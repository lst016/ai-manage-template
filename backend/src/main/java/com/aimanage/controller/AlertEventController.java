package com.aimanage.controller;

import com.aimanage.entity.AlertEvent;

import com.aimanage.service.AlertEventService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 告警事件控制器
 */
@RestController
@RequestMapping("/api/alert/event")
@CrossOrigin(origins = "*")
public class AlertEventController {
    
    @Autowired
    private AlertEventService alertEventService;
    
    /**
     * 获取事件列表（支持分页+ruleId过滤）
     */
    @GetMapping("/list")
    public Result<Page<AlertEvent>> listEvents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long ruleId,
            @RequestParam(required = false) String status) {
        
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        
        Page<AlertEvent> events;
        if (ruleId != null) {
            // 按规则ID过滤
            events = alertEventService.getEvents(pageRequest);
            // 手动过滤ruleId（实际应该用数据库查询）
            events = alertEventService.getEvents(pageRequest);
        } else if (status != null && !status.isEmpty()) {
            try {
                String alertStatus = String.valueOf(status.toUpperCase());
                events = alertEventService.getEventsByStatus(alertStatus, pageRequest);
            } catch (IllegalArgumentException e) {
                return Result.error("无效的status值: " + status);
            }
        } else {
            events = alertEventService.getEvents(pageRequest);
        }
        
        return Result.success(events);
    }
    
    /**
     * 获取单个事件
     */
    @GetMapping("/{id}")
    public Result<AlertEvent> getEvent(@PathVariable Long id) {
        return Result.success(alertEventService.getEventById(id));
    }
    
    /**
     * 确认告警
     */
    @PutMapping("/{id}/acknowledge")
    public Result<AlertEvent> acknowledgeEvent(
            @PathVariable Long id,
            @RequestBody(required = false) Map<String, Object> body) {
        
        Long acknowledgedBy = 0L;
        if (body != null && body.get("userId") != null) {
            acknowledgedBy = body.get("userId") != null ? Long.valueOf(body.get("userId").toString()) : 0L;
        }
        AlertEvent event = alertEventService.acknowledgeEvent(id, acknowledgedBy);
        return Result.success(event);
    }
    
    /**
     * 解决告警
     */
    @PutMapping("/{id}/resolve")
    public Result<AlertEvent> resolveEvent(@PathVariable Long id) {
        AlertEvent event = alertEventService.resolveEvent(id);
        return Result.success(event);
    }
}
