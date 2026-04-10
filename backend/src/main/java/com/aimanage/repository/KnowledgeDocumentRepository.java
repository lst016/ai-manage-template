package com.aimanage.repository;

import com.aimanage.entity.KnowledgeDocument;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KnowledgeDocumentRepository extends JpaRepository<KnowledgeDocument, Long> {
    List<KnowledgeDocument> findByKnowledgeBaseId(Long knowledgeBaseId);
    List<KnowledgeDocument> findByStatus(String status);
    List<KnowledgeDocument> findByKnowledgeBaseIdAndStatus(Long knowledgeBaseId, String status);
}
