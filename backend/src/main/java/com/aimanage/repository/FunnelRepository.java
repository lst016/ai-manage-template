package com.aimanage.repository;

import com.aimanage.entity.Funnel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface FunnelRepository extends JpaRepository<Funnel, Long> {
    List<Funnel> findByStatus(String status);
    List<Funnel> findByCreatedBy(Long createdBy);
}
