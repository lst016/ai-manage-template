package com.aimanage.service;

import com.aimanage.entity.Subscription;
import com.aimanage.entity.SubscriptionPlan;
import com.aimanage.entity.TenantUsage;
import com.aimanage.entity.enums.SubscriptionStatus;
import com.aimanage.repository.SubscriptionRepository;
import com.aimanage.repository.SubscriptionPlanRepository;
import com.aimanage.repository.TenantUsageRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class SubscriptionService {
    private final SubscriptionRepository subscriptionRepository;
    private final SubscriptionPlanRepository planRepository;
    private final TenantUsageRepository usageRepository;

    public SubscriptionService(SubscriptionRepository subscriptionRepository,
                              SubscriptionPlanRepository planRepository,
                              TenantUsageRepository usageRepository) {
        this.subscriptionRepository = subscriptionRepository;
        this.planRepository = planRepository;
        this.usageRepository = usageRepository;
    }

    // Subscription CRUD
    public Subscription createSubscription(Long tenantId, Long planId, LocalDateTime startDate, LocalDateTime endDate) {
        Subscription subscription = new Subscription();
        subscription.setTenantId(tenantId);
        subscription.setPlanId(planId);
        subscription.setStartDate(startDate);
        subscription.setEndDate(endDate);
        subscription.setStatus(SubscriptionStatus.ACTIVE);
        subscription.setAutoRenew(true);
        return subscriptionRepository.save(subscription);
    }

    public Subscription cancelSubscription(Long id) {
        Optional<Subscription> opt = subscriptionRepository.findById(id);
        if (opt.isPresent()) {
            Subscription sub = opt.get();
            sub.setStatus(SubscriptionStatus.CANCELLED);
            return subscriptionRepository.save(sub);
        }
        return null;
    }

    public Subscription renewSubscription(Long id, LocalDateTime newEndDate) {
        Optional<Subscription> opt = subscriptionRepository.findById(id);
        if (opt.isPresent()) {
            Subscription sub = opt.get();
            sub.setEndDate(newEndDate);
            sub.setStatus(SubscriptionStatus.ACTIVE);
            return subscriptionRepository.save(sub);
        }
        return null;
    }

    public Subscription upgradePlan(Long id, Long newPlanId) {
        Optional<Subscription> opt = subscriptionRepository.findById(id);
        if (opt.isPresent()) {
            Subscription sub = opt.get();
            sub.setPlanId(newPlanId);
            return subscriptionRepository.save(sub);
        }
        return null;
    }

    public Subscription downgradePlan(Long id, Long newPlanId) {
        return upgradePlan(id, newPlanId);
    }

    public Optional<Subscription> getSubscriptionByTenant(Long tenantId) {
        return subscriptionRepository.findByTenantId(tenantId);
    }

    public List<Subscription> getSubscriptionsByStatus(SubscriptionStatus status) {
        return subscriptionRepository.findByStatus(status);
    }

    public List<Subscription> checkExpiringSubscriptions(int daysFromNow) {
        LocalDateTime threshold = LocalDateTime.now().plusDays(daysFromNow);
        return subscriptionRepository.findByStatusAndEndDateBefore(SubscriptionStatus.ACTIVE, threshold);
    }

    // Subscription Plan CRUD
    public List<SubscriptionPlan> getPublicPlans() {
        return planRepository.findByIsPublicTrueOrderBySortOrder();
    }

    public List<SubscriptionPlan> getAllPlans() {
        return planRepository.findAllByOrderBySortOrder();
    }

    public SubscriptionPlan createPlan(SubscriptionPlan plan) {
        return planRepository.save(plan);
    }

    public SubscriptionPlan updatePlan(Long id, SubscriptionPlan updated) {
        Optional<SubscriptionPlan> opt = planRepository.findById(id);
        if (opt.isPresent()) {
            SubscriptionPlan plan = opt.get();
            plan.setName(updated.getName());
            plan.setDescription(updated.getDescription());
            plan.setFeatures(updated.getFeatures());
            plan.setLimits(updated.getLimits());
            plan.setPricing(updated.getPricing());
            plan.setIsPublic(updated.getIsPublic());
            plan.setSortOrder(updated.getSortOrder());
            return planRepository.save(plan);
        }
        return null;
    }

    // Usage tracking
    public TenantUsage recordUsage(Long tenantId, Long planId, LocalDateTime periodStart, LocalDateTime periodEnd,
                                   Integer userCount, Long storageUsed, Long apiCalls, Double cost) {
        TenantUsage usage = new TenantUsage();
        usage.setTenantId(tenantId);
        usage.setPlanId(planId);
        usage.setPeriodStart(periodStart);
        usage.setPeriodEnd(periodEnd);
        usage.setUserCount(userCount);
        usage.setStorageUsed(storageUsed);
        usage.setApiCalls(apiCalls);
        usage.setCost(cost);
        usage.setComputedAt(LocalDateTime.now());
        return usageRepository.save(usage);
    }

    public List<TenantUsage> getUsageByTenant(Long tenantId) {
        return usageRepository.findByTenantId(tenantId);
    }

    public Optional<TenantUsage> getUsageByTenantAndPeriod(Long tenantId, LocalDateTime periodStart) {
        return usageRepository.findByTenantIdAndPeriodStart(tenantId, periodStart);
    }

    public List<TenantUsage> getUsageStats(Long tenantId, LocalDateTime start, LocalDateTime end) {
        return usageRepository.findByTenantIdAndPeriodStartBetween(tenantId, start, end);
    }
}
