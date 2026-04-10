package com.aimanage.repository;

import com.aimanage.entity.FlagTarget;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FlagTargetRepository extends JpaRepository<FlagTarget, Long> {
    List<FlagTarget> findByFlagId(Long flagId);
    List<FlagTarget> findByFlagIdAndEnabledTrue(Long flagId);
    List<FlagTarget> findByFlagIdOrderByRolloutOrderAsc(Long flagId);
}
