package com.aimanage.repository;

import com.aimanage.entity.ApiAnalytics;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApiAnalyticsRepository extends JpaRepository<ApiAnalytics, Long> {
    Optional<ApiAnalytics> findByEndpointAndStatDate(String endpoint, LocalDate statDate);
    List<ApiAnalytics> findByStatDate(LocalDate statDate);
    List<ApiAnalytics> findByStatDateBetween(LocalDate start, LocalDate end);
    
    @Query("SELECT SUM(a.callCount) FROM ApiAnalytics a WHERE a.statDate = :date")
    Long sumCallCountByDate(LocalDate date);
    
    @Query("SELECT SUM(a.errorCount) FROM ApiAnalytics a WHERE a.statDate = :date")
    Long sumErrorCountByDate(LocalDate date);
}
