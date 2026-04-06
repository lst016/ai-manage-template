package com.aimanage.controller;

import com.aimanage.entity.SysNotification;
import com.aimanage.service.NotificationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notification")
public class NotificationController {
    
    @Autowired
    private NotificationService notificationService;
    
    @GetMapping("/list")
    public Result<List<SysNotification>> list(@RequestParam(required = false) Long userId) {
        // 默认 userId 为 1，实际项目中从认证上下文获取
        if (userId == null) {
            userId = 1L;
        }
        return Result.success(notificationService.listByUserId(userId));
    }
    
    @PutMapping("/{id}/read")
    public Result<SysNotification> markAsRead(@PathVariable Long id) {
        return Result.success(notificationService.markAsRead(id));
    }
    
    @PostMapping("/send")
    public Result<SysNotification> send(@RequestBody Map<String, Object> params) {
        Long userId = params.get("userId") != null ? Long.valueOf(params.get("userId").toString()) : 1L;
        String title = (String) params.get("title");
        String content = (String) params.get("content");
        String type = (String) params.getOrDefault("type", "info");
        return Result.success(notificationService.createNotification(userId, title, content, type));
    }
}
