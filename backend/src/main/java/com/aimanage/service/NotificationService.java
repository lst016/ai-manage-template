package com.aimanage.service;

import com.aimanage.entity.SysNotification;
import com.aimanage.repository.NotificationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class NotificationService {
    
    @Autowired
    private NotificationRepository notificationRepository;
    
    public List<SysNotification> listByUserId(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }
    
    public SysNotification markAsRead(Long id) {
        SysNotification notification = notificationRepository.findById(id).orElse(null);
        if (notification != null) {
            notification.setIsRead(1);
            return notificationRepository.save(notification);
        }
        return null;
    }
    
    public SysNotification createNotification(Long userId, String title, String content, String type) {
        SysNotification notification = new SysNotification();
        notification.setUserId(userId);
        notification.setTitle(title);
        notification.setContent(content);
        notification.setType(type != null ? type : "info");
        notification.setIsRead(0);
        return notificationRepository.save(notification);
    }
}
