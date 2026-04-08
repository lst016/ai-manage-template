package com.aimanage.repository;

import com.aimanage.entity.ReportTemplate;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReportTemplateRepository extends JpaRepository<ReportTemplate, Long> {

    List<ReportTemplate> findByDeletedFalse();

    Optional<ReportTemplate> findByIdAndDeletedFalse(Long id);

    List<ReportTemplate> findByTypeAndDeletedFalse(String type);
}
