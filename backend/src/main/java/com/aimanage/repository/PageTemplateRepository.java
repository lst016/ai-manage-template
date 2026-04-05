package com.aimanage.repository;

import com.aimanage.entity.PageTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PageTemplateRepository extends JpaRepository<PageTemplate, Long> {
    Optional<PageTemplate> findByCode(String code);
    List<PageTemplate> findByCategory(String category);
    List<PageTemplate> findByBuiltin(Boolean builtin);
    List<PageTemplate> findByCategoryAndBuiltin(String category, Boolean builtin);
    boolean existsByCode(String code);
}
