package com.aimanage.repository;

import com.aimanage.entity.ChatbotEdge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatbotEdgeRepository extends JpaRepository<ChatbotEdge, Long> {
    List<ChatbotEdge> findByFlowId(Long flowId);
    List<ChatbotEdge> findBySourceNodeId(Long sourceNodeId);
    List<ChatbotEdge> findByTargetNodeId(Long targetNodeId);
}
