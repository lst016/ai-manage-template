package com.aimanage.repository;

import com.aimanage.entity.WebhookLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface WebhookLogRepository extends JpaRepository<WebhookLog, Long> {
    Page<WebhookLog> findByWebhookIdOrderByCreatedAtDesc(Long webhookId, Pageable pageable);
    List<WebhookLog> findByWebhookId(Long webhookId);
    List<WebhookLog> findTop50ByWebhookIdOrderByCreatedAtDesc(Long webhookId);
    List<WebhookLog> findByStatus(String status);
}
