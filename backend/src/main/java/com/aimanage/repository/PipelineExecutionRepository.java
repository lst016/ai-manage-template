package com.aimanage.repository;

import com.aimanage.entity.PipelineExecution;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PipelineExecutionRepository extends JpaRepository<PipelineExecution, Long> {
    Page<PipelineExecution> findByPipelineId(Long pipelineId, Pageable pageable);
    List<PipelineExecution> findByPipelineIdAndStatus(Long pipelineId, String status);
}
