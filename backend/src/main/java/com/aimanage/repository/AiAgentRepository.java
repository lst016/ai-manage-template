package com.aimanage.repository;

import com.aimanage.entity.AiAgent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiAgentRepository extends JpaRepository<AiAgent, Long> {
    List<AiAgent> findByIsActiveTrue();
}
