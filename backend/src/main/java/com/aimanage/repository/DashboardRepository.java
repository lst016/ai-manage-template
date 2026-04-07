package com.aimanage.repository;

import com.aimanage.entity.Dashboard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DashboardRepository extends JpaRepository<Dashboard, Long> {

    List<Dashboard> findByDeletedFalse();

    Optional<Dashboard> findByIdAndDeletedFalse(Long id);
}
