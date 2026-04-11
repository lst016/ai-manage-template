package com.aimanage.entity;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_funnel_step")
public class FunnelStep {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    private Long id;

    @Column(name = "funnel_id", nullable = false)
    private Long funnelId;

    @Column(name = "name", length = 200, nullable = false)
    private String name;

    @Column(name = "event_name", length = 200)
    private String eventName;

    @Column(name = "conditions", columnDefinition = "TEXT")
    private String conditions;

    @Column(name = "order_num")
    private Integer orderNum;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    public FunnelStep() {}

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }

    // Getters and Setters
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getFunnelId() { return funnelId; }
    public void setFunnelId(Long funnelId) { this.funnelId = funnelId; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEventName() { return eventName; }
    public void setEventName(String eventName) { this.eventName = eventName; }

    public String getConditions() { return conditions; }
    public void setConditions(String conditions) { this.conditions = conditions; }

    public Integer getOrderNum() { return orderNum; }
    public void setOrderNum(Integer orderNum) { this.orderNum = orderNum; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
