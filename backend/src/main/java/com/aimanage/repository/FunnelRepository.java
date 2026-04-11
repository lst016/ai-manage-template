package com.aimanage.repository;

import com.aimanage.entity.Funnel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface FunnelRepository extends JpaRepository<Funnel, Long> {

    Page<Funnel> findByStatus(String status, Pageable pageable);
}
