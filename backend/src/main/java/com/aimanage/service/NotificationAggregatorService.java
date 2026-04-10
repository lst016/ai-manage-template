package com.aimanage.service;

import com.aimanage.entity.NotificationItem;
import com.aimanage.entity.NotificationPreference;
import com.aimanage.repository.NotificationItemRepository;
import com.aimanage.repository.NotificationPreferenceRepository;
import lombok.RequiredArgsConstructor;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class NotificationAggregatorService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(NotificationAggregatorService.class);

    private final NotificationItemRepository itemRepository;
    private final NotificationPreferenceRepository preferenceRepository;

    @Transactional
    public NotificationItem addNotification(Long userId, String title, String content, 
                                             String source, String priority) {
        NotificationItem item = new NotificationItem();
        item.setUserId(userId);
        item.setTitle(title);
        item.setContent(content);
        item.setSource(source);
        item.setPriority(priority != null ? priority : "NORMAL");
        item.setIsRead(false);
        return itemRepository.save(item);
    }

    public List<NotificationItem> getNotifications(Long userId, boolean unreadOnly) {
        if (unreadOnly) {
            return itemRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        }
        return itemRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional
    public NotificationItem markAsRead(Long notificationId) {
        NotificationItem item = itemRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found: " + notificationId));
        item.setIsRead(true);
        item.setReadAt(LocalDateTime.now());
        return itemRepository.save(item);
    }

    @Transactional
    public void markAllAsRead(Long userId) {
        List<NotificationItem> unread = itemRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        LocalDateTime now = LocalDateTime.now();
        for (NotificationItem item : unread) {
            item.setIsRead(true);
            item.setReadAt(now);
        }
        itemRepository.saveAll(unread);
    }

    public long getUnreadCount(Long userId) {
        return itemRepository.countByUserIdAndIsReadFalse(userId);
    }

    @Transactional
    public NotificationPreference updatePreference(Long userId, String channel, 
                                                    Boolean enabled, String quietStart, String quietEnd) {
        List<NotificationPreference> existing = preferenceRepository.findByUserId(userId);
        
        NotificationPreference pref = existing.stream()
                .filter(p -> p.getChannel().equals(channel))
                .findFirst()
                .orElseGet(() -> {
                    NotificationPreference newPref = new NotificationPreference();
                    newPref.setUserId(userId);
                    newPref.setChannel(channel);
                    return newPref;
                });

        if (enabled != null) pref.setEnabled(enabled);
        if (quietStart != null) pref.setQuietHoursStart(quietStart);
        if (quietEnd != null) pref.setQuietHoursEnd(quietEnd);

        return preferenceRepository.save(pref);
    }

    public List<NotificationPreference> getPreference(Long userId) {
        return preferenceRepository.findByUserId(userId);
    }

    /**
     * Check if a channel is currently in quiet hours for a user
     */
    public boolean isInQuietHours(Long userId, String channel) {
        List<NotificationPreference> prefs = preferenceRepository.findByUserId(userId);
        
        return prefs.stream()
                .filter(p -> p.getChannel().equals(channel) && Boolean.FALSE.equals(p.getEnabled()))
                .findAny()
                .orElse(null) != null;
    }
}
