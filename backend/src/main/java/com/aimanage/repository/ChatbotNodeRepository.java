package com.aimanage.repository;

import com.aimanage.entity.ChatbotNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChatbotNodeRepository extends JpaRepository<ChatbotNode, Long> {
    List<ChatbotNode> findByFlowId(Long flowId);
    Optional<ChatbotNode> findByFlowIdAndNodeKey(Long flowId, String nodeKey);
    List<ChatbotNode> findByFlowIdAndNodeType(Long flowId, String nodeType);
}
