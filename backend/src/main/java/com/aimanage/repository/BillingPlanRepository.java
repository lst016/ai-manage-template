package com.aimanage.repository;

import com.aimanage.entity.BillingPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BillingPlanRepository extends JpaRepository<BillingPlan, Long> {
    List<BillingPlan> findByIsActive(Boolean isActive);
    List<BillingPlan> findByName(String name);
}
