package com.aimanage.repository;

import com.aimanage.entity.AgentTeam;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentTeamRepository extends JpaRepository<AgentTeam, Long> {
    List<AgentTeam> findByCreatedBy(Long createdBy);
    List<AgentTeam> findByStatus(AgentTeam.TeamStatus status);
}
