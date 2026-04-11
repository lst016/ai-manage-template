package com.aimanage.repository;

import com.aimanage.entity.AbVariant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AbVariantRepository extends JpaRepository<AbVariant, Long> {

    List<AbVariant> findByExperimentId(Long experimentId);

    List<AbVariant> findByExperimentIdOrderByCreatedAtAsc(Long experimentId);
}
