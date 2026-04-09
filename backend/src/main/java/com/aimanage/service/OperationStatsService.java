package com.aimanage.service;

import com.aimanage.entity.SysOperationStats;
import com.aimanage.repository.OperationStatsRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class OperationStatsService {
    
    @Autowired
    private OperationStatsRepository operationStatsRepository;
    
    public void recordOperation(Long userId, String operationType, String tableName) {
        LocalDate today = LocalDate.now();
        Optional<SysOperationStats> existing = operationStatsRepository
                .findByStatDateAndUserIdAndOperationTypeAndTableName(today, userId, operationType, tableName);
        
        if (existing.isPresent()) {
            SysOperationStats stats = existing.get();
            stats.setOperationCount(stats.getOperationCount() + 1);
            operationStatsRepository.save(stats);
        } else {
            SysOperationStats stats = new SysOperationStats();
            stats.setStatDate(today);
            stats.setUserId(userId);
            stats.setOperationType(operationType);
            stats.setTableName(tableName);
            stats.setOperationCount(1);
            stats.setCreatedAt(LocalDateTime.now());
            operationStatsRepository.save(stats);
        }
    }
    
    public Page<SysOperationStats> getStatsByDateRange(LocalDate startDate, LocalDate endDate, Pageable pageable) {
        return operationStatsRepository.findByDateRange(startDate, endDate, pageable);
    }
    
    public List<SysOperationStats> getTodayStats() {
        return operationStatsRepository.findByStatDate(LocalDate.now());
    }
    
    public List<Object[]> getDailyStats(LocalDate date) {
        return operationStatsRepository.findDailyStats(date);
    }
    
    public List<SysOperationStats> getUserStats(Long userId) {
        return operationStatsRepository.findByUserId(userId);
    }
}