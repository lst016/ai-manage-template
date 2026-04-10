package com.aimanage.repository;

import com.aimanage.entity.KnowledgeGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface KnowledgeGraphRepository extends JpaRepository<KnowledgeGraph, Long> {
    List<KnowledgeGraph> findByStatus(String status);
    List<KnowledgeGraph> findByNameContaining(String name);
}
