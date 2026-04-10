package com.aimanage.repository;

import com.aimanage.entity.KgEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KgEntityRepository extends JpaRepository<KgEntity, Long> {
    List<KgEntity> findByGraphId(Long graphId);
    List<KgEntity> findByGraphIdAndEntityType(Long graphId, String entityType);
    List<KgEntity> findByGraphIdAndNameContaining(Long graphId, String name);
    long countByGraphId(Long graphId);
}
