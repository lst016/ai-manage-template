package com.aimanage.repository;

import com.aimanage.entity.KgProperty;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KgPropertyRepository extends JpaRepository<KgProperty, Long> {
    List<KgProperty> findByEntityId(Long entityId);
    List<KgProperty> findByRelationId(Long relationId);
    List<KgProperty> findByPropertyKey(String propertyKey);
}
