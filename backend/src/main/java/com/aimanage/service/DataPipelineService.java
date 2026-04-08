package com.aimanage.service;

import com.aimanage.entity.DataPipeline;
import com.aimanage.entity.PipelineNode;
import com.aimanage.repository.DataPipelineRepository;
import com.aimanage.repository.PipelineNodeRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class DataPipelineService {

    @Autowired
    private DataPipelineRepository pipelineRepository;

    @Autowired
    private PipelineNodeRepository nodeRepository;

    public List<DataPipeline> list() {
        return pipelineRepository.findByDeletedFalse();
    }

    public Optional<DataPipeline> getById(Long id) {
        return pipelineRepository.findByIdAndDeletedFalse(id);
    }

    @Transactional
    public DataPipeline create(DataPipeline pipeline) {
        pipeline.setCreatedAt(LocalDateTime.now());
        pipeline.setUpdatedAt(LocalDateTime.now());
        pipeline.setDeleted(0);
        if (pipeline.getStatus() == null) {
            pipeline.setStatus("DRAFT");
        }
        return pipelineRepository.save(pipeline);
    }

    @Transactional
    public DataPipeline update(DataPipeline pipeline) {
        Optional<DataPipeline> existing = pipelineRepository.findByIdAndDeletedFalse(pipeline.getId());
        if (existing.isPresent()) {
            DataPipeline p = existing.get();
            p.setName(pipeline.getName());
            p.setDescription(pipeline.getDescription());
            p.setStatus(pipeline.getStatus());
            p.setConfig(pipeline.getConfig());
            p.setUpdatedAt(LocalDateTime.now());
            return pipelineRepository.save(p);
        }
        return null;
    }

    @Transactional
    public void delete(Long id) {
        Optional<DataPipeline> existing = pipelineRepository.findByIdAndDeletedFalse(id);
        if (existing.isPresent()) {
            DataPipeline p = existing.get();
            p.setDeleted(1);
            p.setUpdatedAt(LocalDateTime.now());
            pipelineRepository.save(p);
            List<PipelineNode> nodes = nodeRepository.findByPipelineIdAndDeletedFalse(id);
            for (PipelineNode node : nodes) {
                node.setDeleted(1);
                node.setUpdatedAt(LocalDateTime.now());
                nodeRepository.save(node);
            }
        }
    }

    public List<PipelineNode> getNodesByPipelineId(Long pipelineId) {
        return nodeRepository.findByPipelineIdAndDeletedFalseOrderByOrderIndex(pipelineId);
    }

    @Transactional
    public PipelineNode addNode(Long pipelineId, PipelineNode node) {
        Optional<DataPipeline> pipeline = pipelineRepository.findByIdAndDeletedFalse(pipelineId);
        if (pipeline.isPresent()) {
            node.setPipelineId(pipelineId);
            node.setCreatedAt(LocalDateTime.now());
            node.setUpdatedAt(LocalDateTime.now());
            node.setDeleted(0);
            return nodeRepository.save(node);
        }
        return null;
    }

    @Transactional
    public PipelineNode updateNode(PipelineNode node) {
        Optional<PipelineNode> existing = nodeRepository.findByIdAndDeletedFalse(node.getId());
        if (existing.isPresent()) {
            PipelineNode n = existing.get();
            n.setName(node.getName());
            n.setNodeType(node.getNodeType());
            n.setConfig(node.getConfig());
            n.setPositionX(node.getPositionX());
            n.setPositionY(node.getPositionY());
            n.setOrderIndex(node.getOrderIndex());
            n.setUpdatedAt(LocalDateTime.now());
            return nodeRepository.save(n);
        }
        return null;
    }

    @Transactional
    public void deleteNode(Long nodeId) {
        Optional<PipelineNode> existing = nodeRepository.findByIdAndDeletedFalse(nodeId);
        if (existing.isPresent()) {
            PipelineNode node = existing.get();
            node.setDeleted(1);
            node.setUpdatedAt(LocalDateTime.now());
            nodeRepository.save(node);
        }
    }

    @Transactional
    public Map<String, Object> execute(Long pipelineId) {
        Map<String, Object> result = new HashMap<>();
        Optional<DataPipeline> pipelineOpt = pipelineRepository.findByIdAndDeletedFalse(pipelineId);
        if (!pipelineOpt.isPresent()) {
            result.put("success", false);
            result.put("message", "Pipeline not found");
            return result;
        }

        DataPipeline pipeline = pipelineOpt.get();
        List<PipelineNode> nodes = nodeRepository.findByPipelineIdAndDeletedFalseOrderByOrderIndex(pipelineId);

        if (nodes.isEmpty()) {
            result.put("success", false);
            result.put("message", "No nodes in pipeline");
            return result;
        }

        result.put("success", true);
        result.put("message", "Pipeline executed");
        result.put("pipelineId", pipelineId);
        result.put("pipelineName", pipeline.getName());
        result.put("nodeCount", nodes.size());

        pipeline.setStatus("RUNNING");
        pipeline.setUpdatedAt(LocalDateTime.now());
        pipelineRepository.save(pipeline);

        for (PipelineNode node : nodes) {
            Map<String, Object> nodeResult = simulateNodeExecution(node);
            nodeResult.put("nodeId", node.getId());
            nodeResult.put("nodeName", node.getName());
            nodeResult.put("nodeType", node.getNodeType());
        }

        pipeline.setStatus("COMPLETED");
        pipeline.setUpdatedAt(LocalDateTime.now());
        pipelineRepository.save(pipeline);

        result.put("status", "COMPLETED");
        return result;
    }

    private Map<String, Object> simulateNodeExecution(PipelineNode node) {
        Map<String, Object> nodeResult = new HashMap<>();
        nodeResult.put("status", "SUCCESS");
        nodeResult.put("message", "Node executed successfully");
        nodeResult.put("processedRows", 100);
        return nodeResult;
    }
}
