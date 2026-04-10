package com.aimanage.service;

import com.aimanage.entity.ApiChangeLog;
import com.aimanage.repository.ApiChangeLogRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@Service
public class ApiChangeLogService {
    private static final Logger log = LoggerFactory.getLogger(ApiChangeLogService.class);

    
    @Autowired
    private ApiChangeLogRepository changeLogRepository;
    
    public ApiChangeLog createChangeLog(ApiChangeLog changeLog) {
        log.info("Creating API change log: {} {} ({})", 
                changeLog.getApiMethod(), changeLog.getApiPath(), changeLog.getChangeType());
        return changeLogRepository.save(changeLog);
    }
    
    public ApiChangeLog updateChangeLog(Long id, ApiChangeLog changeLog) {
        ApiChangeLog existing = changeLogRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Change log not found: " + id));
        
        existing.setApiPath(changeLog.getApiPath());
        existing.setApiMethod(changeLog.getApiMethod());
        existing.setApiVersion(changeLog.getApiVersion());
        existing.setChangeType(changeLog.getChangeType());
        existing.setChangeSummary(changeLog.getChangeSummary());
        existing.setOldSchema(changeLog.getOldSchema());
        existing.setNewSchema(changeLog.getNewSchema());
        existing.setFieldChanges(changeLog.getFieldChanges());
        existing.setBreakingChange(changeLog.getBreakingChange());
        existing.setDeprecationDate(changeLog.getDeprecationDate());
        existing.setSunsetDate(changeLog.getSunsetDate());
        existing.setChangeReason(changeLog.getChangeReason());
        existing.setChangedBy(changeLog.getChangedBy());
        existing.setChangelogUrl(changeLog.getChangelogUrl());
        existing.setAffectedClients(changeLog.getAffectedClients());
        
        log.info("Updating API change log: {}", id);
        return changeLogRepository.save(existing);
    }
    
    public void deleteChangeLog(Long id) {
        log.info("Deleting API change log: {}", id);
        changeLogRepository.deleteById(id);
    }
    
    public Page<ApiChangeLog> listChangeLogs(Pageable pageable) {
        return changeLogRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
    
    public Page<ApiChangeLog> listByApiPath(String apiPath, Pageable pageable) {
        return changeLogRepository.findByApiPathOrderByCreatedAtDesc(apiPath, pageable);
    }
    
    public Page<ApiChangeLog> listByChangeType(String changeType, Pageable pageable) {
        return changeLogRepository.findByChangeTypeOrderByCreatedAtDesc(changeType, pageable);
    }
    
    public Page<ApiChangeLog> listBreakingChanges(Pageable pageable) {
        return changeLogRepository.findByBreakingChangeTrueOrderByCreatedAtDesc(pageable);
    }
    
    public List<ApiChangeLog> getChangeHistory(String apiPath) {
        return changeLogRepository.findByApiPath(apiPath);
    }
    
    public ApiChangeLog getLatestChange(String apiPath) {
        return changeLogRepository.findTopByApiPathOrderByCreatedAtDesc(apiPath).orElse(null);
    }
    
    public List<ApiChangeLog> getUpcomingDeprecations() {
        LocalDate today = LocalDate.now();
        LocalDate thirtyDaysLater = today.plusDays(30);
        return changeLogRepository.findAll();
    }
    
    public Map<String, Object> getChangeLogStats() {
        long total = changeLogRepository.count();
        
        return Map.of(
                "total", total
        );
    }
}
