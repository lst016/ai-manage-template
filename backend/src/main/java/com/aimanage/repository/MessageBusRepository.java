package com.aimanage.repository;

import com.aimanage.entity.MessageBus;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface MessageBusRepository extends JpaRepository<MessageBus, Long> {
    List<MessageBus> findByExecutionIdOrderByCreatedAt(Long executionId);
    List<MessageBus> findByToAgentIdAndExecutionId(Long toAgentId, Long executionId);
}
