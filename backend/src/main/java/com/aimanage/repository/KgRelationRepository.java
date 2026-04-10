package com.aimanage.repository;

import com.aimanage.entity.KgRelation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KgRelationRepository extends JpaRepository<KgRelation, Long> {
    List<KgRelation> findByGraphId(Long graphId);
    List<KgRelation> findByGraphIdAndRelationType(Long graphId, String relationType);
    List<KgRelation> findByGraphIdAndSourceEntityId(Long graphId, Long sourceEntityId);
    List<KgRelation> findByGraphIdAndTargetEntityId(Long graphId, Long targetEntityId);
    long countByGraphId(Long graphId);
}
