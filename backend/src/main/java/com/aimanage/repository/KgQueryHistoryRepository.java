package com.aimanage.repository;

import com.aimanage.entity.KgQueryHistory;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface KgQueryHistoryRepository extends JpaRepository<KgQueryHistory, Long> {
    Page<KgQueryHistory> findByGraphId(Long graphId, Pageable pageable);
}
