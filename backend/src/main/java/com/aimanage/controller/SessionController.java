package com.aimanage.controller;

import com.aimanage.entity.UserSession;
import com.aimanage.service.SessionManagementService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/session")
@CrossOrigin(origins = "*")
public class SessionController {
    
    @Autowired
    private SessionManagementService sessionService;
    
    @GetMapping("/list")
    public Page<UserSession> listActiveSessions(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long userId) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "lastActiveAt"));
        if (userId != null) {
            return sessionService.listUserSessions(userId, pageRequest);
        }
        return sessionService.listActiveSessions(pageRequest);
    }
    
    @PostMapping("/create")
    public Map<String, Object> createSession(@RequestBody Map<String, String> body) {
        Long userId = body.get("userId") != null ? Long.parseLong(body.get("userId")) : 0L;
        String userName = body.get("userName");
        String clientIp = body.get("clientIp");
        String deviceType = body.get("deviceType");
        String browser = body.get("browser");
        String os = body.get("os");
        String location = body.get("location");
        
        UserSession session = sessionService.createSession(userId, userName, clientIp, 
                deviceType, browser, os, location);
        return Map.of("success", true, "sessionKey", session.getSessionKey(), "session", session);
    }
    
    @GetMapping("/user/{userId}/active")
    public List<UserSession> getActiveUserSessions(@PathVariable Long userId) {
        return sessionService.getActiveUserSessions(userId);
    }
    
    @PostMapping("/{sessionKey}/logout")
    public Map<String, Object> forceLogout(
            @PathVariable String sessionKey,
            @RequestBody Map<String, Object> body) {
        String reason = (String) body.get("reason");
        Long actorId = body.get("actorId") != null ? ((Number) body.get("actorId")).longValue() : 0L;
        UserSession session = sessionService.forceLogout(sessionKey, reason, actorId);
        return Map.of("success", true, "session", session);
    }
    
    @PostMapping("/{sessionKey}/invalidate")
    public Map<String, Object> invalidateSession(@PathVariable String sessionKey) {
        sessionService.invalidateSession(sessionKey);
        return Map.of("success", true);
    }
    
    @PostMapping("/user/{userId}/logout-all")
    public Map<String, Object> invalidateAllUserSessions(@PathVariable Long userId) {
        sessionService.invalidateAllUserSessions(userId);
        return Map.of("success", true);
    }
    
    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return sessionService.getSessionStats();
    }
    
    @GetMapping("/{sessionKey}/valid")
    public Map<String, Object> isValid(@PathVariable String sessionKey) {
        boolean valid = sessionService.isSessionValid(sessionKey);
        return Map.of("valid", valid);
    }
    
    @PostMapping("/{sessionKey}/heartbeat")
    public Map<String, Object> heartbeat(@PathVariable String sessionKey) {
        sessionService.updateLastActive(sessionKey);
        return Map.of("success", true);
    }
}
