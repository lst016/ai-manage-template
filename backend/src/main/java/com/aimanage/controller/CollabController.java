package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.CollabService;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController
@RequestMapping("/api/collab-v2")
public class CollabController {
    
    private final CollabService collabService;
    
    public CollabController(CollabService collabService) {
        this.collabService = collabService;
    }
    
    @PostMapping("/sessions")
    public Map<String, Object> createOrGetSession(@RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            String sessionType = (String) body.get("sessionType");
            Long resourceId = body.get("resourceId") != null ?
                ((Number) body.get("resourceId")).longValue() : null;
            String resourceType = (String) body.get("resourceType");
            Long userId = body.get("userId") != null ?
                ((Number) body.get("userId")).longValue() : 0L;
            
            CollabSession session = collabService.createOrGetSession(sessionType, resourceId, resourceType, userId);
            result.put("success", true);
            result.put("data", session);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @GetMapping("/sessions/{sessionKey}")
    public Map<String, Object> getSession(@PathVariable String sessionKey) {
        Map<String, Object> result = new HashMap<>();
        Optional<CollabSession> session = collabService.getSessionByKey(sessionKey);
        result.put("success", session.isPresent());
        session.ifPresent(s -> result.put("data", s));
        return result;
    }
    
    @GetMapping("/sessions/{sessionKey}/state")
    public Map<String, Object> getSessionState(@PathVariable String sessionKey) {
        Map<String, Object> res = new HashMap<>();
        Optional<CollabSession> session = collabService.getSessionByKey(sessionKey);
        if (session.isPresent()) {
            res.put("success", true);
            res.put("data", collabService.getSessionState(session.get().getId()));
        } else {
            res.put("success", false);
            res.put("error", "Session not found");
        }
        return res;
    }
    
    @GetMapping("/sessions/{sessionKey}/operations")
    public Map<String, Object> getOperations(@PathVariable String sessionKey,
            @RequestParam(required = false) Integer sinceVersion) {
        Map<String, Object> result = new HashMap<>();
        Optional<CollabSession> session = collabService.getSessionByKey(sessionKey);
        if (session.isEmpty()) {
            result.put("success", false);
            result.put("error", "Session not found");
            return result;
        }
        
        List<CollabOperation> ops = collabService.getOperationsSince(session.get().getId(), sinceVersion);
        result.put("success", true);
        result.put("data", ops);
        return result;
    }
    
    @PostMapping("/sessions/{sessionKey}/operations")
    public Map<String, Object> applyOperation(@PathVariable String sessionKey,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            Optional<CollabSession> sessionOpt = collabService.getSessionByKey(sessionKey);
            if (sessionOpt.isEmpty()) {
                result.put("success", false);
                result.put("error", "Session not found");
                return result;
            }
            
            String operationType = (String) body.get("operationType");
            Integer baseVersion = body.get("baseVersion") != null ?
                ((Number) body.get("baseVersion")).intValue() : 0;
            String userId = (String) body.get("userId");
            String userName = (String) body.get("userName");
            String path = (String) body.get("path");
            String operationData = body.get("operationData") != null ?
                new com.fasterxml.jackson.databind.ObjectMapper().writeValueAsString(body.get("operationData")) : "{}";
            String clientId = (String) body.get("clientId");
            Long timestampMs = body.get("timestamp") != null ?
                ((Number) body.get("timestamp")).longValue() : System.currentTimeMillis();
            
            CollabOperation op = collabService.applyOperation(sessionOpt.get().getId(),
                operationType, baseVersion, userId, userName, path, operationData, clientId, timestampMs);
            result.put("success", true);
            result.put("data", op);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @PostMapping("/sessions/{sessionKey}/lock")
    public Map<String, Object> acquireLock(@PathVariable String sessionKey,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            Optional<CollabSession> sessionOpt = collabService.getSessionByKey(sessionKey);
            if (sessionOpt.isEmpty()) {
                result.put("success", false);
                result.put("error", "Session not found");
                return result;
            }
            
            String userId = (String) body.get("userId");
            int ttl = body.get("ttl") != null ? ((Number) body.get("ttl")).intValue() : 30;
            
            boolean acquired = collabService.acquireLock(sessionOpt.get().getId(), userId, ttl);
            result.put("success", true);
            result.put("data", Map.of("acquired", acquired));
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @PostMapping("/sessions/{sessionKey}/unlock")
    public Map<String, Object> releaseLock(@PathVariable String sessionKey,
            @RequestBody Map<String, Object> body) {
        Map<String, Object> result = new HashMap<>();
        try {
            Optional<CollabSession> sessionOpt = collabService.getSessionByKey(sessionKey);
            if (sessionOpt.isEmpty()) {
                result.put("success", false);
                result.put("error", "Session not found");
                return result;
            }
            
            String userId = (String) body.get("userId");
            collabService.releaseLock(sessionOpt.get().getId(), userId);
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
    
    @PostMapping("/sessions/{sessionKey}/archive")
    public Map<String, Object> archiveSession(@PathVariable String sessionKey) {
        Map<String, Object> result = new HashMap<>();
        try {
            Optional<CollabSession> sessionOpt = collabService.getSessionByKey(sessionKey);
            if (sessionOpt.isEmpty()) {
                result.put("success", false);
                result.put("error", "Session not found");
                return result;
            }
            collabService.archiveSession(sessionOpt.get().getId());
            result.put("success", true);
        } catch (Exception e) {
            result.put("success", false);
            result.put("error", e.getMessage());
        }
        return result;
    }
}
