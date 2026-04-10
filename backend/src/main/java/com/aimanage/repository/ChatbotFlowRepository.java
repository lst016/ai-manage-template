package com.aimanage.repository;

import com.aimanage.entity.ChatbotFlow;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChatbotFlowRepository extends JpaRepository<ChatbotFlow, Long> {
    Optional<ChatbotFlow> findByFlowKey(String flowKey);
    List<ChatbotFlow> findByStatus(String status);
    List<ChatbotFlow> findByIsActive(Boolean isActive);
    List<ChatbotFlow> findByUserId(Long userId);
}
