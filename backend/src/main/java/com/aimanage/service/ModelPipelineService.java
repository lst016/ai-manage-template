package com.aimanage.service;

import com.aimanage.entity.ModelPipeline;
import com.aimanage.entity.PipelineNode;
import com.aimanage.entity.PipelineVersion;
import com.aimanage.repository.ModelPipelineRepository;
import com.aimanage.repository.PipelineNodeRepository;
import com.aimanage.repository.PipelineVersionRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class ModelPipelineService {

    private final ModelPipelineRepository pipelineRepository;
    private final PipelineNodeRepository nodeRepository;
    private final PipelineVersionRepository versionRepository;

    public ModelPipelineService(
            ModelPipelineRepository pipelineRepository,
            PipelineNodeRepository nodeRepository,
            PipelineVersionRepository versionRepository) {
        this.pipelineRepository = pipelineRepository;
        this.nodeRepository = nodeRepository;
        this.versionRepository = versionRepository;
    }

    public List<ModelPipeline> listPipelines() {
        return pipelineRepository.findAll();
    }

    public ModelPipeline getPipeline(Long id) {
        return pipelineRepository.findById(id).orElse(null);
    }

    public ModelPipeline createPipeline(String name, String description, String config) {
        ModelPipeline pipeline = new ModelPipeline();
        pipeline.setName(name);
        pipeline.setDescription(description);
        pipeline.setConfig(config);
        pipeline.setVersion("1.0.0");
        pipeline.setStatus("draft");
        pipeline.setCreatedAt(LocalDateTime.now());
        pipeline.setUpdatedAt(LocalDateTime.now());
        return pipelineRepository.save(pipeline);
    }

    public ModelPipeline updatePipeline(Long id, String name, String description, String config, String status) {
        ModelPipeline pipeline = pipelineRepository.findById(id).orElse(null);
        if (pipeline == null) return null;
        if (name != null) pipeline.setName(name);
        if (description != null) pipeline.setDescription(description);
        if (config != null) pipeline.setConfig(config);
        if (status != null) pipeline.setStatus(status);
        pipeline.setUpdatedAt(LocalDateTime.now());
        return pipelineRepository.save(pipeline);
    }

    public void deletePipeline(Long id) {
        nodeRepository.findByPipelineIdAndDeletedFalseOrderByOrderIndex(id)
            .forEach(node -> nodeRepository.delete(node));
        versionRepository.findByPipelineIdOrderByCreatedAtDesc(id).forEach(v -> versionRepository.delete(v));
        pipelineRepository.deleteById(id);
    }

    public PipelineNode addNode(Long pipelineId, String nodeType, String modelKey, Integer positionX, Integer positionY, String config, String nextNodeIds) {
        PipelineNode node = new PipelineNode();
        node.setPipelineId(pipelineId);
        node.setNodeType(nodeType);
        node.setModelKey(modelKey);
        node.setPositionX(positionX != null ? positionX.doubleValue() : null);
        node.setPositionY(positionY != null ? positionY.doubleValue() : null);
        node.setConfig(config);
        node.setNextNodeIds(nextNodeIds);
        node.setDeleted(0);
        return nodeRepository.save(node);
    }

    public List<PipelineNode> getNodes(Long pipelineId) {
        return nodeRepository.findByPipelineId(pipelineId);
    }

    public void deleteNode(Long nodeId) {
        nodeRepository.findByIdAndDeletedFalse(nodeId).ifPresent(node -> {
            node.setDeleted(1);
            node.setUpdatedAt(LocalDateTime.now());
            nodeRepository.save(node);
        });
    }

    public PipelineVersion createVersion(Long pipelineId, String version, String configSnapshot, String changelog) {
        PipelineVersion pv = new PipelineVersion();
        pv.setPipelineId(pipelineId);
        pv.setVersion(version);
        pv.setConfigSnapshot(configSnapshot);
        pv.setChangelog(changelog);
        pv.setCreatedAt(LocalDateTime.now());
        
        pipelineRepository.findById(pipelineId).ifPresent(p -> {
            p.setVersion(version);
            p.setUpdatedAt(LocalDateTime.now());
            pipelineRepository.save(p);
        });
        
        return versionRepository.save(pv);
    }

    public List<PipelineVersion> getVersions(Long pipelineId) {
        return versionRepository.findByPipelineIdOrderByCreatedAtDesc(pipelineId);
    }

    public Optional<PipelineVersion> getVersion(Long pipelineId, String version) {
        return versionRepository.findByPipelineIdAndVersion(pipelineId, version);
    }
}
