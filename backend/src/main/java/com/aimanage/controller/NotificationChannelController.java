package com.aimanage.controller;

import com.aimanage.entity.NotificationChannel;
import com.aimanage.service.NotificationChannelService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notification-channel")
public class NotificationChannelController {
    
    @Autowired
    private NotificationChannelService service;
    
    @GetMapping("/list")
    public List<NotificationChannel> list() {
        return service.list();
    }
    
    @GetMapping("/active")
    public List<NotificationChannel> listActive() {
        return service.listActive();
    }
    
    @PostMapping("/create")
    public NotificationChannel create(@RequestBody NotificationChannel channel) {
        return service.create(channel);
    }
    
    @PutMapping("/{id}")
    public NotificationChannel update(@PathVariable Long id, @RequestBody NotificationChannel channel) {
        return service.update(id, channel);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        service.delete(id);
        return Map.of("success", true);
    }
    
    @PostMapping("/send")
    public Map<String, Object> send(@RequestBody Map<String, Object> payload) {
        return service.send(payload);
    }
}
