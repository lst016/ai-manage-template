package com.aimanage.repository;

import com.aimanage.entity.AgentTeamMember;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentTeamMemberRepository extends JpaRepository<AgentTeamMember, Long> {
    List<AgentTeamMember> findByTeamIdOrderByExecutionOrder(Long teamId);
    void deleteByTeamId(Long teamId);
}
