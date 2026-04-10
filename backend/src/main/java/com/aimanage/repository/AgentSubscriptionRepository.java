package com.aimanage.repository;

import com.aimanage.entity.AgentSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface AgentSubscriptionRepository extends JpaRepository<AgentSubscription, Long> {
    List<AgentSubscription> findByUserId(Long userId);
    Optional<AgentSubscription> findByUserIdAndMarketplaceAgentId(Long userId, Long marketplaceAgentId);
}
