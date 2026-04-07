package com.aimanage.repository;

import com.aimanage.entity.Webhook;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WebhookRepository extends JpaRepository<Webhook, Long> {
    List<Webhook> findByActiveTrue();
    List<Webhook> findByEventType(String eventType);
    List<Webhook> findByTableName(String tableName);
    List<Webhook> findByEventTypeAndTableName(String eventType, String tableName);
    List<Webhook> findByIsEnabledTrue();
    List<Webhook> findByEventTypeAndIsEnabled(String eventType, Boolean isEnabled);
    List<Webhook> findByTableNameAndIsEnabled(String tableName, Boolean isEnabled);
}
