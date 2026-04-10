package com.aimanage.service;

import com.aimanage.entity.CommandAudit;
import com.aimanage.repository.CommandAuditRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.security.MessageDigest;
import java.util.Map;

@Service
public class CommandAuditService {
    private static final Logger log = LoggerFactory.getLogger(CommandAuditService.class);

    
    @Autowired
    private CommandAuditRepository auditRepository;
    
    public CommandAudit logCommand(CommandAudit audit) {
        if (audit.getCommandHash() == null && audit.getCommandText() != null) {
            audit.setCommandHash(hashCommand(audit.getCommandText()));
        }
        log.debug("Logging command: type={} user={} status={}", 
                audit.getCommandType(), audit.getUserName(), audit.getResultStatus());
        return auditRepository.save(audit);
    }
    
    public CommandAudit logCommand(String commandType, String commandText, Long userId, 
            String userName, String resultStatus, String resultSummary, String targetResource,
            Integer executionTimeMs, String clientIp) {
        CommandAudit audit = new CommandAudit();
        audit.setCommandType(commandType);
        audit.setCommandText(commandText);
        audit.setCommandHash(hashCommand(commandText));
        audit.setUserId(userId);
        audit.setUserName(userName);
        audit.setResultStatus(resultStatus);
        audit.setResultSummary(truncate(resultSummary, 500));
        audit.setTargetResource(targetResource);
        audit.setExecutionTimeMs(executionTimeMs);
        audit.setClientIp(clientIp);
        audit.setCreatedAt(java.time.LocalDateTime.now());
        return auditRepository.save(audit);
    }
    
    public Page<CommandAudit> listAudits(Pageable pageable) {
        return auditRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
    
    public Page<CommandAudit> listByUser(Long userId, Pageable pageable) {
        return auditRepository.findByUserIdOrderByCreatedAtDesc(userId, pageable);
    }
    
    public Page<CommandAudit> listBySession(String sessionId, Pageable pageable) {
        return auditRepository.findBySessionIdOrderByCreatedAtDesc(sessionId, pageable);
    }
    
    public Page<CommandAudit> listByCommandType(String commandType, Pageable pageable) {
        return auditRepository.findByCommandTypeOrderByCreatedAtDesc(commandType, pageable);
    }
    
    public Map<String, Object> getAuditStats() {
        long total = auditRepository.count();
        long success = auditRepository.countByResultStatus("SUCCESS");
        long failed = auditRepository.countByResultStatus("FAILED");
        long timeout = auditRepository.countByResultStatus("TIMEOUT");
        
        return Map.of(
                "total", total,
                "success", success,
                "failed", failed,
                "timeout", timeout,
                "successRate", total > 0 ? String.format("%.2f", (double) success / total * 100) + "%" : "N/A"
        );
    }
    
    private String hashCommand(String command) {
        if (command == null) return null;
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            byte[] digest = md.digest(command.getBytes());
            StringBuilder sb = new StringBuilder();
            for (byte b : digest) {
                sb.append(String.format("%02x", b));
            }
            return sb.toString();
        } catch (Exception e) {
            return String.valueOf(command.hashCode());
        }
    }
    
    private String truncate(String str, int maxLen) {
        if (str == null) return null;
        return str.length() > maxLen ? str.substring(0, maxLen) : str;
    }
}
