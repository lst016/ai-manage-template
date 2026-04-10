package com.aimanage.repository;

import com.aimanage.entity.ApiChangeLog;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ApiChangeLogRepository extends JpaRepository<ApiChangeLog, Long> {
    Page<ApiChangeLog> findAllByOrderByCreatedAtDesc(Pageable pageable);
    Page<ApiChangeLog> findByApiPathOrderByCreatedAtDesc(String apiPath, Pageable pageable);
    Page<ApiChangeLog> findByChangeTypeOrderByCreatedAtDesc(String changeType, Pageable pageable);
    Page<ApiChangeLog> findByBreakingChangeTrueOrderByCreatedAtDesc(Pageable pageable);
    List<ApiChangeLog> findByApiPath(String apiPath);
    Optional<ApiChangeLog> findTopByApiPathOrderByCreatedAtDesc(String apiPath);
}
