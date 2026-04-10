package com.aimanage.service;

import com.aimanage.entity.UserSession;
import com.aimanage.repository.UserSessionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class SessionManagementService {
    private static final Logger log = LoggerFactory.getLogger(SessionManagementService.class);

    
    @Autowired
    private UserSessionRepository sessionRepository;
    
    public UserSession createSession(Long userId, String userName, String clientIp, 
            String deviceType, String browser, String os, String location) {
        String sessionKey = UUID.randomUUID().toString();
        LocalDateTime now = LocalDateTime.now();
        
        UserSession session = new UserSession();
        session.setSessionKey(sessionKey);
        session.setUserId(userId);
        session.setUserName(userName);
        session.setClientIp(clientIp);
        session.setDeviceType(deviceType);
        session.setBrowser(browser);
        session.setOs(os);
        session.setLocation(location);
        session.setLoginAt(now);
        session.setLastActiveAt(now);
        session.setMaxDurationHours(8);
        session.setIsActive(true);
        session.setForceLogout(false);
        session.setCreatedAt(now);
        
        log.info("Creating session for user {}: sessionKey={}", userName, sessionKey);
        return sessionRepository.save(session);
    }
    
    public void updateLastActive(String sessionKey) {
        sessionRepository.findBySessionKey(sessionKey).ifPresent(session -> {
            session.setLastActiveAt(LocalDateTime.now());
            sessionRepository.save(session);
        });
    }
    
    public UserSession forceLogout(String sessionKey, String reason, Long actorId) {
        UserSession session = sessionRepository.findBySessionKey(sessionKey)
                .orElseThrow(() -> new IllegalArgumentException("Session not found: " + sessionKey));
        
        session.setIsActive(false);
        session.setForceLogout(true);
        session.setForceLogoutReason(reason);
        log.info("Force logout session {} by actor {}: {}", sessionKey, actorId, reason);
        return sessionRepository.save(session);
    }
    
    public void invalidateSession(String sessionKey) {
        sessionRepository.findBySessionKey(sessionKey).ifPresent(session -> {
            session.setIsActive(false);
            sessionRepository.save(session);
            log.info("Session invalidated: {}", sessionKey);
        });
    }
    
    public void invalidateAllUserSessions(Long userId) {
        List<UserSession> sessions = sessionRepository.findByUserIdAndIsActiveTrue(userId);
        for (UserSession session : sessions) {
            session.setIsActive(false);
            session.setForceLogout(true);
            session.setForceLogoutReason("Admin logout all sessions");
            sessionRepository.save(session);
        }
        log.info("Invalidated {} sessions for user {}", sessions.size(), userId);
    }
    
    public Page<UserSession> listActiveSessions(Pageable pageable) {
        return sessionRepository.findByIsActiveTrueOrderByLastActiveAtDesc(pageable);
    }
    
    public Page<UserSession> listUserSessions(Long userId, Pageable pageable) {
        return sessionRepository.findByUserIdOrderByLoginAtDesc(userId, pageable);
    }
    
    public List<UserSession> getActiveUserSessions(Long userId) {
        return sessionRepository.findByUserIdAndIsActiveTrue(userId);
    }
    
    public Map<String, Object> getSessionStats() {
        long totalActive = sessionRepository.countByIsActiveTrue();
        
        return Map.of(
                "activeSessions", totalActive
        );
    }
    
    public void cleanupExpiredSessions() {
        LocalDateTime now = LocalDateTime.now();
        List<UserSession> allSessions = sessionRepository.findByIsActiveFalse();
        for (UserSession session : allSessions) {
            if (session.getExpiresAt() != null && session.getExpiresAt().isBefore(now)) {
                sessionRepository.delete(session);
            }
        }
        log.info("Cleaned up expired sessions");
    }
    
    public boolean isSessionValid(String sessionKey) {
        return sessionRepository.findBySessionKey(sessionKey)
                .map(s -> Boolean.TRUE.equals(s.getIsActive()) && !Boolean.TRUE.equals(s.getForceLogout()))
                .orElse(false);
    }
}
