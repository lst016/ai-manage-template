package com.aimanage.repository;

import com.aimanage.entity.PipelineVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PipelineVersionRepository extends JpaRepository<PipelineVersion, Long> {
    List<PipelineVersion> findByPipelineIdOrderByCreatedAtDesc(Long pipelineId);
    Optional<PipelineVersion> findByPipelineIdAndVersion(Long pipelineId, String version);
}
