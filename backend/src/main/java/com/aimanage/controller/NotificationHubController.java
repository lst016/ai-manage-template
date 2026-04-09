package com.aimanage.controller;

import com.aimanage.entity.NotificationItem;
import com.aimanage.entity.NotificationPreference;
import com.aimanage.service.NotificationAggregatorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notification-hub")
@RequiredArgsConstructor
public class NotificationHubController {

    private final NotificationAggregatorService service;

    @GetMapping("/list")
    public ResponseEntity<List<NotificationItem>> list(
            @RequestParam Long userId,
            @RequestParam(required = false, defaultValue = "false") boolean unreadOnly) {
        return ResponseEntity.ok(service.getNotifications(userId, unreadOnly));
    }

    @GetMapping("/unread-count")
    public ResponseEntity<Map<String, Long>> unreadCount(@RequestParam Long userId) {
        Map<String, Long> result = new HashMap<>();
        result.put("count", service.getUnreadCount(userId));
        return ResponseEntity.ok(result);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<NotificationItem> markAsRead(@PathVariable Long id) {
        return ResponseEntity.ok(service.markAsRead(id));
    }

    @PutMapping("/read-all")
    public ResponseEntity<Void> markAllAsRead(@RequestParam Long userId) {
        service.markAllAsRead(userId);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/send")
    public ResponseEntity<NotificationItem> send(@RequestBody Map<String, String> payload) {
        NotificationItem item = service.addNotification(
                Long.parseLong(payload.get("userId")),
                payload.get("title"),
                payload.get("content"),
                payload.get("source"),
                payload.get("priority")
        );
        return ResponseEntity.ok(item);
    }

    @GetMapping("/preference")
    public ResponseEntity<List<NotificationPreference>> getPreference(@RequestParam Long userId) {
        return ResponseEntity.ok(service.getPreference(userId));
    }

    @PutMapping("/preference")
    public ResponseEntity<NotificationPreference> updatePreference(@RequestBody Map<String, Object> payload) {
        NotificationPreference pref = service.updatePreference(
                Long.parseLong(payload.get("userId").toString()),
                payload.get("channel").toString(),
                payload.get("enabled") != null ? Boolean.parseBoolean(payload.get("enabled").toString()) : null,
                payload.get("quietHoursStart") != null ? payload.get("quietHoursStart").toString() : null,
                payload.get("quietHoursEnd") != null ? payload.get("quietHoursEnd").toString() : null
        );
        return ResponseEntity.ok(pref);
    }
}
