package com.aimanage.repository;

import com.aimanage.entity.AlertSubscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AlertSubscriptionRepository extends JpaRepository<AlertSubscription, Long> {
    List<AlertSubscription> findByUserId(Long userId);
    List<AlertSubscription> findByRuleId(Long ruleId);
    List<AlertSubscription> findByChannelId(Long channelId);
    List<AlertSubscription> findByUserIdAndRuleId(Long userId, Long ruleId);
}
