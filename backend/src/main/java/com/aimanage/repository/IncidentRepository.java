package com.aimanage.repository;

import com.aimanage.entity.Incident;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;
import java.util.List;

@Repository
public interface IncidentRepository extends JpaRepository<Incident, Long> {
    Optional<Incident> findByIncidentKey(String incidentKey);
    Page<Incident> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<Incident> findByStatusOrderByCreatedAtDesc(String status, Pageable pageable);
    Page<Incident> findBySeverityOrderByCreatedAtDesc(String severity, Pageable pageable);
    Page<Incident> findByAssignedToOrderByCreatedAtDesc(Long assignedTo, Pageable pageable);
    long countByStatus(String status);
    long countBySeverity(String severity);
}
