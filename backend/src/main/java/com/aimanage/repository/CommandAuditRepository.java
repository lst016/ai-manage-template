package com.aimanage.repository;

import com.aimanage.entity.CommandAudit;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommandAuditRepository extends JpaRepository<CommandAudit, Long> {
    Page<CommandAudit> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<CommandAudit> findByUserIdOrderByCreatedAtDesc(Long userId, Pageable pageable);
    Page<CommandAudit> findBySessionIdOrderByCreatedAtDesc(String sessionId, Pageable pageable);
    Page<CommandAudit> findByCommandTypeOrderByCreatedAtDesc(String commandType, Pageable pageable);
    Page<CommandAudit> findByResultStatusOrderByCreatedAtDesc(String resultStatus, Pageable pageable);
    long countByResultStatus(String resultStatus);
}
