package com.aimanage.repository;

import com.aimanage.entity.FeatureFlag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FeatureFlagRepository extends JpaRepository<FeatureFlag, Long> {
    Optional<FeatureFlag> findByFlagKey(String flagKey);
    List<FeatureFlag> findByEnabledTrue();
    List<FeatureFlag> findByEnvironment(String environment);
    boolean existsByFlagKey(String flagKey);
}
