package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_agent_subscription")
public class AgentSubscription {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "marketplace_agent_id")
    private Long marketplaceAgentId;

    @Column(length = 20)
    private String status; // ACTIVE/CANCELLED

    @Column(name = "subscribed_at")
    private LocalDateTime subscribedAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getUserId() { return userId; }
    public void setUserId(Long userId) { this.userId = userId; }

    public Long getMarketplaceAgentId() { return marketplaceAgentId; }
    public void setMarketplaceAgentId(Long marketplaceAgentId) { this.marketplaceAgentId = marketplaceAgentId; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getSubscribedAt() { return subscribedAt; }
    public void setSubscribedAt(LocalDateTime subscribedAt) { this.subscribedAt = subscribedAt; }
}
