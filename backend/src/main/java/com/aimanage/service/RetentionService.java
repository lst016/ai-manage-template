package com.aimanage.service;

import com.aimanage.entity.RetentionCohort;
import com.aimanage.repository.RetentionCohortRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Slf4j
@Service
public class RetentionService {

    @Autowired
    private RetentionCohortRepository retentionCohortRepository;

    public RetentionCohort create(RetentionCohort cohort) {
        log.info("Creating retention cohort for date: {}", cohort.getCohortDate());
        return retentionCohortRepository.save(cohort);
    }

    public Optional<RetentionCohort> getById(Long id) {
        return retentionCohortRepository.findById(id);
    }

    public Page<RetentionCohort> list(Pageable pageable) {
        return retentionCohortRepository.findAll(pageable);
    }

    public List<RetentionCohort> listByDateRange(LocalDate startDate, LocalDate endDate) {
        return retentionCohortRepository.findByCohortDateBetween(startDate, endDate);
    }

    public List<RetentionCohort> listByPeriod(String period) {
        return retentionCohortRepository.findByPeriod(period);
    }

    public RetentionCohort calculateRetention(LocalDate cohortDate, String period, Long cohortSize, Long retainedUsers) {
        RetentionCohort cohort = new RetentionCohort();
        cohort.setCohortDate(cohortDate);
        cohort.setPeriod(period);
        cohort.setCohortSize(cohortSize);
        cohort.setRetainedUsers(retainedUsers);
        
        double retentionRate = cohortSize > 0 ? (double) retainedUsers / cohortSize : 0.0;
        cohort.setRetentionRate(retentionRate);
        
        return retentionCohortRepository.save(cohort);
    }
}
