package com.aimanage.repository;

import com.aimanage.entity.CollabSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CollabSessionRepository extends JpaRepository<CollabSession, Long> {
    Optional<CollabSession> findBySessionKey(String sessionKey);
    List<CollabSession> findByResourceIdAndResourceType(Long resourceId, String resourceType);
    List<CollabSession> findByStatus(String status);
}
