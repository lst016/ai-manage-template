package com.aimanage.repository;

import com.aimanage.entity.ModelPipeline;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface ModelPipelineRepository extends JpaRepository<ModelPipeline, Long> {
    List<ModelPipeline> findByStatus(String status);
    List<ModelPipeline> findByNameContaining(String name);
}
