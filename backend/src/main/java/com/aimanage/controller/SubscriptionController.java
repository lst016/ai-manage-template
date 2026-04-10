package com.aimanage.controller;

import com.aimanage.entity.Subscription;
import com.aimanage.entity.SubscriptionPlan;
import com.aimanage.entity.TenantUsage;
import com.aimanage.entity.enums.SubscriptionStatus;
import com.aimanage.service.SubscriptionService;
import org.springframework.web.bind.annotation.*;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subscription")
public class SubscriptionController {
    private final SubscriptionService subscriptionService;

    public SubscriptionController(SubscriptionService subscriptionService) {
        this.subscriptionService = subscriptionService;
    }

    @GetMapping("/list")
    public Map<String, Object> getAllSubscriptions(@RequestParam(required = false) String status) {
        List<Subscription> subscriptions;
        if (status != null) {
            subscriptions = subscriptionService.getSubscriptionsByStatus(SubscriptionStatus.valueOf(status.toUpperCase()));
        } else {
            subscriptions = subscriptionService.getSubscriptionsByStatus(SubscriptionStatus.ACTIVE);
        }
        return Map.of("code", 0, "message", "success", "data", subscriptions);
    }

    @PostMapping("/create")
    public Map<String, Object> createSubscription(@RequestBody Map<String, Object> request) {
        Long tenantId = ((Number) request.get("tenantId")).longValue();
        Long planId = ((Number) request.get("planId")).longValue();
        LocalDateTime startDate = request.get("startDate") != null ? 
            LocalDateTime.parse((String) request.get("startDate")) : LocalDateTime.now();
        LocalDateTime endDate = LocalDateTime.parse((String) request.get("endDate"));
        
        Subscription subscription = subscriptionService.createSubscription(tenantId, planId, startDate, endDate);
        return Map.of("code", 0, "message", "success", "data", subscription);
    }

    @PutMapping("/{id}/cancel")
    public Map<String, Object> cancelSubscription(@PathVariable Long id) {
        Subscription subscription = subscriptionService.cancelSubscription(id);
        return Map.of("code", 0, "message", "success", "data", subscription);
    }

    @PutMapping("/{id}/renew")
    public Map<String, Object> renewSubscription(@PathVariable Long id, @RequestBody Map<String, String> request) {
        LocalDateTime newEndDate = LocalDateTime.parse(request.get("endDate"));
        Subscription subscription = subscriptionService.renewSubscription(id, newEndDate);
        return Map.of("code", 0, "message", "success", "data", subscription);
    }

    @PutMapping("/{id}/upgrade")
    public Map<String, Object> upgradePlan(@PathVariable Long id, @RequestBody Map<String, Long> request) {
        Subscription subscription = subscriptionService.upgradePlan(id, request.get("planId"));
        return Map.of("code", 0, "message", "success", "data", subscription);
    }

    @PutMapping("/{id}/downgrade")
    public Map<String, Object> downgradePlan(@PathVariable Long id, @RequestBody Map<String, Long> request) {
        Subscription subscription = subscriptionService.downgradePlan(id, request.get("planId"));
        return Map.of("code", 0, "message", "success", "data", subscription);
    }

    @GetMapping("/tenant/{tenantId}")
    public Map<String, Object> getSubscriptionByTenant(@PathVariable Long tenantId) {
        return subscriptionService.getSubscriptionByTenant(tenantId)
            .map(sub -> Map.of("code", 0, "message", "success", "data", sub))
            .orElse(Map.of("code", 1, "message", "Subscription not found", "data", Map.of()));
    }

    @GetMapping("/expiring")
    public Map<String, Object> getExpiringSubscriptions(@RequestParam(defaultValue = "7") int days) {
        List<Subscription> subscriptions = subscriptionService.checkExpiringSubscriptions(days);
        return Map.of("code", 0, "message", "success", "data", subscriptions);
    }

    @GetMapping("/plan/list")
    public Map<String, Object> getPlanList(@RequestParam(defaultValue = "false") boolean all) {
        List<SubscriptionPlan> plans = all ? 
            subscriptionService.getAllPlans() : subscriptionService.getPublicPlans();
        return Map.of("code", 0, "message", "success", "data", plans);
    }

    @PostMapping("/plan/create")
    public Map<String, Object> createPlan(@RequestBody SubscriptionPlan plan) {
        SubscriptionPlan created = subscriptionService.createPlan(plan);
        return Map.of("code", 0, "message", "success", "data", created);
    }

    @PutMapping("/plan/{id}")
    public Map<String, Object> updatePlan(@PathVariable Long id, @RequestBody SubscriptionPlan plan) {
        SubscriptionPlan updated = subscriptionService.updatePlan(id, plan);
        return Map.of("code", 0, "message", "success", "data", updated);
    }

    @PostMapping("/usage/record")
    public Map<String, Object> recordUsage(@RequestBody Map<String, Object> request) {
        Long tenantId = ((Number) request.get("tenantId")).longValue();
        Long planId = request.get("planId") != null ? ((Number) request.get("planId")).longValue() : null;
        LocalDateTime periodStart = LocalDateTime.parse((String) request.get("periodStart"));
        LocalDateTime periodEnd = LocalDateTime.parse((String) request.get("periodEnd"));
        Integer userCount = request.get("userCount") != null ? ((Number) request.get("userCount")).intValue() : 0;
        Long storageUsed = request.get("storageUsed") != null ? ((Number) request.get("storageUsed")).longValue() : 0L;
        Long apiCalls = request.get("apiCalls") != null ? ((Number) request.get("apiCalls")).longValue() : 0L;
        Double cost = request.get("cost") != null ? ((Number) request.get("cost")).doubleValue() : 0.0;

        TenantUsage usage = subscriptionService.recordUsage(tenantId, planId, periodStart, periodEnd,
            userCount, storageUsed, apiCalls, cost);
        return Map.of("code", 0, "message", "success", "data", usage);
    }

    @GetMapping("/usage/{tenantId}")
    public Map<String, Object> getUsage(@PathVariable Long tenantId,
                                       @RequestParam(required = false) String periodStart) {
        List<TenantUsage> usages;
        if (periodStart != null) {
            usages = List.of(subscriptionService.getUsageByTenantAndPeriod(tenantId, LocalDateTime.parse(periodStart))
                .orElse(null)).stream().filter(u -> u != null).toList();
        } else {
            usages = subscriptionService.getUsageByTenant(tenantId);
        }
        return Map.of("code", 0, "message", "success", "data", usages);
    }
}
