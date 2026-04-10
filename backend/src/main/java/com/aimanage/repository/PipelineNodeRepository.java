package com.aimanage.repository;

import com.aimanage.entity.PipelineNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PipelineNodeRepository extends JpaRepository<PipelineNode, Long> {

    List<PipelineNode> findByPipelineIdAndDeletedFalseOrderByOrderIndex(Long pipelineId);

    Optional<PipelineNode> findByIdAndDeletedFalse(Long id);
    List<PipelineNode> findByPipelineId(Long pipelineId);

    List<PipelineNode> findByPipelineIdAndDeletedFalse(Long pipelineId);
}
