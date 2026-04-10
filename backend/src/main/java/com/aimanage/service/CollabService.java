package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class CollabService {
    
    private final CollabSessionRepository sessionRepository;
    private final CollabOperationRepository operationRepository;
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public CollabService(CollabSessionRepository sessionRepository,
            CollabOperationRepository operationRepository) {
        this.sessionRepository = sessionRepository;
        this.operationRepository = operationRepository;
    }
    
    @Transactional
    public CollabSession createOrGetSession(String sessionType, Long resourceId,
            String resourceType, Long userId) {
        // Try to find existing active session
        List<CollabSession> existing = sessionRepository.findByResourceIdAndResourceType(resourceId, resourceType);
        for (CollabSession s : existing) {
            if ("ACTIVE".equals(s.getStatus())) {
                return s;
            }
        }
        
        // Create new session
        CollabSession session = new CollabSession();
        session.setSessionKey(UUID.randomUUID().toString());
        session.setSessionType(sessionType);
        session.setResourceId(resourceId);
        session.setResourceType(resourceType);
        session.setStatus("ACTIVE");
        session.setVersion(1);
        session.setActiveUsers("[]");
        session.setUserId(userId);
        session.setCreatedAt(LocalDateTime.now());
        session.setUpdatedAt(LocalDateTime.now());
        return sessionRepository.save(session);
    }
    
    public Optional<CollabSession> getSessionByKey(String sessionKey) {
        return sessionRepository.findBySessionKey(sessionKey);
    }
    
    @Transactional
    public CollabOperation applyOperation(Long sessionId, String operationType,
            Integer baseVersion, String userId, String userName,
            String path, String operationData, String clientId, Long timestampMs) {
        
        Optional<CollabSession> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isEmpty()) {
            throw new RuntimeException("Session not found: " + sessionId);
        }
        CollabSession session = sessionOpt.get();
        
        // Check for duplicate (idempotency via clientId)
        List<CollabOperation> existingOps = operationRepository.findTop100BySessionIdOrderByDocumentVersionDesc(sessionId);
        for (CollabOperation op : existingOps) {
            if (clientId != null && clientId.equals(op.getClientId())) {
                return op; // Already applied, return existing
            }
        }
        
        // Simple OT: increment version
        int newVersion = session.getVersion() + 1;
        
        CollabOperation operation = new CollabOperation();
        operation.setSessionId(sessionId);
        operation.setOperationType(operationType);
        operation.setDocumentVersion(newVersion);
        operation.setUserId(userId);
        operation.setUserName(userName);
        operation.setPath(path);
        operation.setOperationData(operationData);
        operation.setBaseVersion(baseVersion);
        operation.setRevisionId((long) newVersion);
        operation.setIsCommitted(true);
        operation.setClientId(clientId);
        operation.setTimestampMs(timestampMs);
        operation.setCreatorId(0L);
        operation.setCreatedAt(LocalDateTime.now());
        
        // Update session version
        session.setVersion(newVersion);
        session.setUpdatedAt(LocalDateTime.now());
        sessionRepository.save(session);
        
        return operationRepository.save(operation);
    }
    
    public List<CollabOperation> getOperationsSince(Long sessionId, Integer sinceVersion) {
        if (sinceVersion == null || sinceVersion <= 0) {
            return operationRepository.findBySessionIdOrderByDocumentVersionAsc(sessionId);
        }
        return operationRepository.findBySessionIdAndDocumentVersionGreaterThanOrderByDocumentVersionAsc(
            sessionId, sinceVersion);
    }
    
    public Map<String, Object> getSessionState(Long sessionId) {
        Map<String, Object> state = new HashMap<>();
        Optional<CollabSession> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isEmpty()) {
            return state;
        }
        CollabSession session = sessionOpt.get();
        
        state.put("sessionKey", session.getSessionKey());
        state.put("sessionType", session.getSessionType());
        state.put("resourceId", session.getResourceId());
        state.put("version", session.getVersion());
        state.put("lockOwner", session.getLockOwner());
        state.put("lockExpiresAt", session.getLockExpiresAt());
        state.put("status", session.getStatus());
        
        // Get recent operations
        List<CollabOperation> ops = operationRepository.findTop100BySessionIdOrderByDocumentVersionDesc(sessionId);
        state.put("recentOperations", ops.size());
        state.put("lastOperationAt", ops.isEmpty() ? null : ops.get(0).getCreatedAt());
        
        return state;
    }
    
    @Transactional
    public boolean acquireLock(Long sessionId, String userId, int ttlSeconds) {
        Optional<CollabSession> sessionOpt = sessionRepository.findById(sessionId);
        if (sessionOpt.isEmpty()) return false;
        
        CollabSession session = sessionOpt.get();
        LocalDateTime now = LocalDateTime.now();
        
        // Check existing lock
        if (session.getLockOwner() != null && !session.getLockOwner().isEmpty()) {
            if (session.getLockExpiresAt() != null && session.getLockExpiresAt().isAfter(now)) {
                // Lock is active and not owned by this user
                if (!session.getLockOwner().equals(userId)) {
                    return false;
                }
            }
        }
        
        session.setLockOwner(userId);
        session.setLockExpiresAt(now.plusSeconds(ttlSeconds));
        session.setUpdatedAt(now);
        sessionRepository.save(session);
        return true;
    }
    
    @Transactional
    public void releaseLock(Long sessionId, String userId) {
        Optional<CollabSession> sessionOpt = sessionRepository.findById(sessionId);
        sessionOpt.ifPresent(session -> {
            if (userId.equals(session.getLockOwner())) {
                session.setLockOwner(null);
                session.setLockExpiresAt(null);
                session.setUpdatedAt(LocalDateTime.now());
                sessionRepository.save(session);
            }
        });
    }
    
    @Transactional
    public void archiveSession(Long sessionId) {
        sessionRepository.findById(sessionId).ifPresent(session -> {
            session.setStatus("ARCHIVED");
            session.setUpdatedAt(LocalDateTime.now());
            sessionRepository.save(session);
        });
    }
    
    @Transactional
    public void updateActiveUsers(Long sessionId, String activeUsersJson) {
        sessionRepository.findById(sessionId).ifPresent(session -> {
            session.setActiveUsers(activeUsersJson);
            session.setUpdatedAt(LocalDateTime.now());
            sessionRepository.save(session);
        });
    }
}
