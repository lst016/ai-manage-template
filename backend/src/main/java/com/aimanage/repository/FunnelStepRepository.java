package com.aimanage.repository;

import com.aimanage.entity.FunnelStep;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FunnelStepRepository extends JpaRepository<FunnelStep, Long> {
    List<FunnelStep> findByFunnelIdOrderByOrderNumAsc(Long funnelId);
}
