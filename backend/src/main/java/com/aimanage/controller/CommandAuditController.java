package com.aimanage.controller;

import com.aimanage.entity.CommandAudit;
import com.aimanage.service.CommandAuditService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/audit/command")
@CrossOrigin(origins = "*")
public class CommandAuditController {
    
    @Autowired
    private CommandAuditService auditService;
    
    @GetMapping("/list")
    public Page<CommandAudit> listAudits(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) Long userId,
            @RequestParam(required = false) String sessionId,
            @RequestParam(required = false) String commandType,
            @RequestParam(required = false) String resultStatus) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        
        if (userId != null) {
            return auditService.listByUser(userId, pageRequest);
        }
        if (sessionId != null) {
            return auditService.listBySession(sessionId, pageRequest);
        }
        if (commandType != null) {
            return auditService.listByCommandType(commandType, pageRequest);
        }
        if (resultStatus != null) {
            return auditService.listByCommandType(resultStatus, pageRequest);
        }
        return auditService.listAudits(pageRequest);
    }
    
    @PostMapping("/log")
    public Map<String, Object> logCommand(@RequestBody CommandAudit audit) {
        CommandAudit logged = auditService.logCommand(audit);
        return Map.of("success", true, "id", logged.getId());
    }
    
    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return auditService.getAuditStats();
    }
}
