package com.aimanage.repository;

import com.aimanage.entity.DataPipeline;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DataPipelineRepository extends JpaRepository<DataPipeline, Long> {

    List<DataPipeline> findByDeletedFalse();

    Optional<DataPipeline> findByIdAndDeletedFalse(Long id);
}
