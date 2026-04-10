package com.aimanage.repository;

import com.aimanage.entity.ChatbotEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ChatbotEntityRepository extends JpaRepository<ChatbotEntity, Long> {
    List<ChatbotEntity> findByFlowId(Long flowId);
    Optional<ChatbotEntity> findByFlowIdAndEntityKey(Long flowId, String entityKey);
}
