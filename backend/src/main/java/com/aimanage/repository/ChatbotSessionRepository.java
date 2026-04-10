package com.aimanage.repository;

import com.aimanage.entity.ChatbotSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChatbotSessionRepository extends JpaRepository<ChatbotSession, Long> {
    Optional<ChatbotSession> findBySessionKey(String sessionKey);
    List<ChatbotSession> findByFlowId(Long flowId);
    List<ChatbotSession> findByUserId(Long userId);
    List<ChatbotSession> findByStatus(String status);
}
