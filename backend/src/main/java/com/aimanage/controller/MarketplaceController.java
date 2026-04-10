package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.MarketplaceService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/marketplace")
public class MarketplaceController {
    @Autowired
    private MarketplaceService service;

    @GetMapping("/list")
    public List<MarketplaceAgent> list(@RequestParam(required = false) String category,
                                       @RequestParam(required = false) String status) {
        return service.listAgents(category, status);
    }

    @GetMapping("/popular")
    public List<MarketplaceAgent> popular() {
        return service.getPopular();
    }

    @PostMapping("/publish")
    public MarketplaceAgent publish(@RequestBody MarketplaceAgent agent) {
        return service.publishAgent(agent);
    }

    @PutMapping("/{id}")
    public MarketplaceAgent update(@PathVariable Long id, @RequestBody MarketplaceAgent agent) {
        return service.updateAgent(id, agent);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteAgent(id);
    }

    @PostMapping("/{agentId}/install")
    public void install(@PathVariable Long agentId) {
        service.installAgent(agentId);
    }

    @PostMapping("/{agentId}/review")
    public AgentReview review(@PathVariable Long agentId, @RequestBody AgentReview review) {
        return service.addReview(agentId, review);
    }

    @GetMapping("/{agentId}/reviews")
    public List<AgentReview> reviews(@PathVariable Long agentId) {
        return service.getReviews(agentId);
    }

    @PostMapping("/subscribe")
    public AgentSubscription subscribe(@RequestBody java.util.Map<String, Long> body) {
        return service.subscribe(body.get("userId"), body.get("agentId"));
    }

    @DeleteMapping("/unsubscribe")
    public void unsubscribe(@RequestBody java.util.Map<String, Long> body) {
        service.unsubscribe(body.get("userId"), body.get("agentId"));
    }

    @GetMapping("/subscriptions/{userId}")
    public List<AgentSubscription> subscriptions(@PathVariable Long userId) {
        return service.getSubscriptions(userId);
    }
}
