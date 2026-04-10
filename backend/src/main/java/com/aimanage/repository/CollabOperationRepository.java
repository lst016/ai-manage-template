package com.aimanage.repository;

import com.aimanage.entity.CollabOperation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CollabOperationRepository extends JpaRepository<CollabOperation, Long> {
    List<CollabOperation> findBySessionIdOrderByDocumentVersionAsc(Long sessionId);
    List<CollabOperation> findBySessionIdAndDocumentVersionGreaterThanOrderByDocumentVersionAsc(Long sessionId, Integer version);
    List<CollabOperation> findTop100BySessionIdOrderByDocumentVersionDesc(Long sessionId);
}
