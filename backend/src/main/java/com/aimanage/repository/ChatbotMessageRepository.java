package com.aimanage.repository;

import com.aimanage.entity.ChatbotMessage;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ChatbotMessageRepository extends JpaRepository<ChatbotMessage, Long> {
    List<ChatbotMessage> findBySessionIdOrderByCreatedAtAsc(Long sessionId);
    List<ChatbotMessage> findByNodeId(Long nodeId);
}
