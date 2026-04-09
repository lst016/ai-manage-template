package com.aimanage.repository;

import com.aimanage.entity.AnalysisJob;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AnalysisJobRepository extends JpaRepository<AnalysisJob, Long> {
    List<AnalysisJob> findByStatus(String status);
    List<AnalysisJob> findTop10ByOrderByCreatedAtDesc();
}
