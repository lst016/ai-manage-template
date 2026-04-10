package com.aimanage.repository;

import com.aimanage.entity.PipelineNode;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PipelineNodeRepository extends JpaRepository<PipelineNode, Long> {
    List<PipelineNode> findByPipelineId(Long pipelineId);
    List<PipelineNode> findByPipelineIdAndNodeType(Long pipelineId, String nodeType);
}
