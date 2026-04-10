package com.aimanage.repository;

import com.aimanage.entity.PromptTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PromptTemplateRepository extends JpaRepository<PromptTemplate, Long> {
    List<PromptTemplate> findByIsActiveTrue();
    List<PromptTemplate> findByCategory(String category);
    List<PromptTemplate> findByNameContaining(String keyword);
}
