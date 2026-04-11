package com.aimanage.repository;

import com.aimanage.entity.AbAssignment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface AbAssignmentRepository extends JpaRepository<AbAssignment, Long> {

    Optional<AbAssignment> findByExperimentIdAndUserId(Long experimentId, Long userId);

    long countByExperimentIdAndVariantId(Long experimentId, Long variantId);
}
