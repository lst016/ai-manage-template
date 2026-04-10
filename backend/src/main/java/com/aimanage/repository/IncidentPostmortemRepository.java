package com.aimanage.repository;

import com.aimanage.entity.IncidentPostmortem;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface IncidentPostmortemRepository extends JpaRepository<IncidentPostmortem, Long> {
    Optional<IncidentPostmortem> findByIncidentId(Long incidentId);
    List<IncidentPostmortem> findByStatus(String status);
}
