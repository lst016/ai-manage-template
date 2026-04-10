package com.aimanage.repository;

import com.aimanage.entity.ChatbotIntent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChatbotIntentRepository extends JpaRepository<ChatbotIntent, Long> {
    List<ChatbotIntent> findByFlowId(Long flowId);
    Optional<ChatbotIntent> findByFlowIdAndIntentKey(Long flowId, String intentKey);
    List<ChatbotIntent> findByIsActive(Boolean isActive);
    List<ChatbotIntent> findByFlowIdAndIsActive(Long flowId, Boolean isActive);
}
