package com.aimanage.repository;

import com.aimanage.entity.ModelRouter;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ModelRouterRepository extends JpaRepository<ModelRouter, Long> {
    List<ModelRouter> findByIsActiveTrue();
    List<ModelRouter> findByIsActiveTrueOrderByPriorityAsc();
}
