package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class MarketplaceService {
    @Autowired
    private MarketplaceAgentRepository agentRepository;

    @Autowired
    private AgentReviewRepository reviewRepository;

    @Autowired
    private AgentSubscriptionRepository subscriptionRepository;

    public MarketplaceAgent publishAgent(MarketplaceAgent agent) {
        agent.setStatus("PUBLISHED");
        agent.setCreatedAt(LocalDateTime.now());
        agent.setUpdatedAt(LocalDateTime.now());
        return agentRepository.save(agent);
    }

    public MarketplaceAgent updateAgent(Long id, MarketplaceAgent agent) {
        agent.setId(id);
        agent.setUpdatedAt(LocalDateTime.now());
        return agentRepository.save(agent);
    }

    public void deleteAgent(Long id) {
        agentRepository.deleteById(id);
    }

    public List<MarketplaceAgent> listAgents(String category, String status) {
        if (category != null && status != null) return agentRepository.findByStatusAndCategory(status, category);
        if (category != null) return agentRepository.findByCategory(category);
        if (status != null) return agentRepository.findByStatus(status);
        return agentRepository.findAll();
    }

    public List<MarketplaceAgent> getPopular() {
        return agentRepository.findPopular();
    }

    public void installAgent(Long agentId) {
        agentRepository.findById(agentId).ifPresent(a -> {
            a.setInstallCount(a.getInstallCount() + 1);
            agentRepository.save(a);
        });
    }

    public AgentReview addReview(Long agentId, AgentReview review) {
        review.setMarketplaceAgentId(agentId);
        review.setCreatedAt(LocalDateTime.now());
        AgentReview saved = reviewRepository.save(review);
        updateRating(agentId);
        return saved;
    }

    public List<AgentReview> getReviews(Long agentId) {
        return reviewRepository.findByMarketplaceAgentId(agentId);
    }

    private void updateRating(Long agentId) {
        List<AgentReview> reviews = reviewRepository.findByMarketplaceAgentId(agentId);
        if (reviews.isEmpty()) return;
        BigDecimal avg = reviews.stream().map(AgentReview::getRating).reduce(BigDecimal.ZERO, BigDecimal::add)
                .divide(BigDecimal.valueOf(reviews.size()), 2, java.math.RoundingMode.HALF_UP);
        agentRepository.findById(agentId).ifPresent(a -> {
            a.setRating(avg);
            agentRepository.save(a);
        });
    }

    public AgentSubscription subscribe(Long userId, Long agentId) {
        Optional<AgentSubscription> existing = subscriptionRepository.findByUserIdAndMarketplaceAgentId(userId, agentId);
        if (existing.isPresent()) return existing.get();
        AgentSubscription sub = new AgentSubscription();
        sub.setUserId(userId);
        sub.setMarketplaceAgentId(agentId);
        sub.setStatus("ACTIVE");
        sub.setSubscribedAt(LocalDateTime.now());
        return subscriptionRepository.save(sub);
    }

    public void unsubscribe(Long userId, Long agentId) {
        subscriptionRepository.findByUserIdAndMarketplaceAgentId(userId, agentId).ifPresent(s -> {
            s.setStatus("CANCELLED");
            subscriptionRepository.save(s);
        });
    }

    public List<AgentSubscription> getSubscriptions(Long userId) {
        return subscriptionRepository.findByUserId(userId);
    }
}
