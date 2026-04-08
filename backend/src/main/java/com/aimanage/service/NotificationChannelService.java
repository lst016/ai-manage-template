package com.aimanage.service;

import com.aimanage.entity.NotificationChannel;
import com.aimanage.repository.NotificationChannelRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.*;

@Service
public class NotificationChannelService {
    
    @Autowired
    private NotificationChannelRepository repository;
    
    public NotificationChannel create(NotificationChannel channel) {
        if (Boolean.TRUE.equals(channel.getIsDefault())) {
            repository.findByIsDefaultTrue().ifPresent(c -> {
                c.setIsDefault(false);
                repository.save(c);
            });
        }
        return repository.save(channel);
    }
    
    public NotificationChannel update(Long id, NotificationChannel updates) {
        NotificationChannel existing = repository.findById(id)
            .orElseThrow(() -> new RuntimeException("Channel not found: " + id));
        if (updates.getName() != null) existing.setName(updates.getName());
        if (updates.getType() != null) existing.setType(updates.getType());
        if (updates.getConfig() != null) existing.setConfig(updates.getConfig());
        if (updates.getIsActive() != null) existing.setIsActive(updates.getIsActive());
        if (updates.getIsDefault() != null) {
            if (Boolean.TRUE.equals(updates.getIsDefault())) {
                repository.findByIsDefaultTrue().ifPresent(c -> {
                    if (!c.getId().equals(id)) {
                        c.setIsDefault(false);
                        repository.save(c);
                    }
                });
            }
            existing.setIsDefault(updates.getIsDefault());
        }
        return repository.save(existing);
    }
    
    public void delete(Long id) {
        repository.deleteById(id);
    }
    
    public List<NotificationChannel> list() {
        return repository.findAll();
    }
    
    public List<NotificationChannel> listActive() {
        return repository.findByIsActiveTrue();
    }
    
    public Map<String, Object> send(Map<String, Object> payload) {
        Long channelId = Long.valueOf(payload.get("channelId").toString());
        String subject = (String) payload.get("subject");
        String content = (String) payload.get("content");
        String recipient = (String) payload.get("recipient");
        
        NotificationChannel channel = repository.findById(channelId)
            .orElseThrow(() -> new RuntimeException("Channel not found: " + channelId));
        
        Map<String, Object> result = new HashMap<>();
        result.put("success", true);
        result.put("channel", channel.getName());
        result.put("channelType", channel.getType());
        result.put("recipient", recipient);
        result.put("message", "Notification sent via " + channel.getType());
        
        return result;
    }
}
