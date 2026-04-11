package com.aimanage.repository;

import com.aimanage.entity.RetentionCohort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface RetentionCohortRepository extends JpaRepository<RetentionCohort, Long> {
    List<RetentionCohort> findByCohortDateBetween(LocalDate startDate, LocalDate endDate);
    List<RetentionCohort> findByPeriod(String period);
}
