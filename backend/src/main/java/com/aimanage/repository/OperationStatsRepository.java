package com.aimanage.repository;

import com.aimanage.entity.SysOperationStats;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface OperationStatsRepository extends JpaRepository<SysOperationStats, Long> {
    
    Optional<SysOperationStats> findByStatDateAndUserIdAndOperationTypeAndTableName(
            LocalDate statDate, Long userId, String operationType, String tableName);
    
    List<SysOperationStats> findByStatDate(LocalDate statDate);
    
    List<SysOperationStats> findByUserId(Long userId);
    
    @Query("SELECT o FROM SysOperationStats o WHERE o.statDate BETWEEN ?1 AND ?2 ORDER BY o.statDate DESC")
    Page<SysOperationStats> findByDateRange(LocalDate startDate, LocalDate endDate, Pageable pageable);
    
    @Query("SELECT o.operationType, SUM(o.operationCount) FROM SysOperationStats o WHERE o.statDate = ?1 GROUP BY o.operationType")
    List<Object[]> findDailyStats(LocalDate date);
}