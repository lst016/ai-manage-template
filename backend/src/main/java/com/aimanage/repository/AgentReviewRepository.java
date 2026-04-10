package com.aimanage.repository;

import com.aimanage.entity.AgentReview;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface AgentReviewRepository extends JpaRepository<AgentReview, Long> {
    List<AgentReview> findByMarketplaceAgentId(Long marketplaceAgentId);
}
