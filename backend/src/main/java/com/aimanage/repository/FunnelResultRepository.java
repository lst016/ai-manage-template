package com.aimanage.repository;

import com.aimanage.entity.FunnelResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface FunnelResultRepository extends JpaRepository<FunnelResult, Long> {
    List<FunnelResult> findByFunnelIdAndDate(Long funnelId, LocalDate date);
    List<FunnelResult> findByFunnelId(Long funnelId);
}
