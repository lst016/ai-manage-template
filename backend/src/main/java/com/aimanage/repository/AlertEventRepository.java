package com.aimanage.repository;

import com.aimanage.entity.AlertEvent;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlertEventRepository extends JpaRepository<AlertEvent, Long> {
    List<AlertEvent> findByRuleId(Long ruleId);
    Page<AlertEvent> findByStatus(String status, Pageable pageable);
    Page<AlertEvent> findByRuleIdOrderByCreatedAtDesc(Long ruleId, Pageable pageable);
    Page<AlertEvent> findAllByOrderByCreatedAtDesc(Pageable pageable);
    List<AlertEvent> findByStatusAndCreatedAtAfter(String status, java.time.LocalDateTime after);
    long countByStatus(String status);
}