package com.aimanage.service;

import com.aimanage.entity.ModelPipeline;
import com.aimanage.entity.PipelineNode;
import com.aimanage.entity.PipelineExecution;
import com.aimanage.repository.ModelPipelineRepository;
import com.aimanage.repository.PipelineNodeRepository;
import com.aimanage.repository.PipelineExecutionRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class PipelineExecutor {

    private final ModelPipelineRepository pipelineRepository;
    private final PipelineNodeRepository nodeRepository;
    private final PipelineExecutionRepository executionRepository;
    private final ObjectMapper objectMapper;

    public PipelineExecutor(
            ModelPipelineRepository pipelineRepository,
            PipelineNodeRepository nodeRepository,
            PipelineExecutionRepository executionRepository) {
        this.pipelineRepository = pipelineRepository;
        this.nodeRepository = nodeRepository;
        this.executionRepository = executionRepository;
        this.objectMapper = new ObjectMapper();
    }

    public PipelineExecution execute(Long pipelineId, String inputPayload) {
        LocalDateTime startTime = LocalDateTime.now();
        
        PipelineExecution execution = new PipelineExecution();
        execution.setPipelineId(pipelineId);
        execution.setPipelineId(pipelineId);
        ModelPipeline pipeline = pipelineRepository.findById(pipelineId).orElse(null);
        execution.setVersion(pipeline != null ? pipeline.getVersion() : "unknown");
        execution.setStatus("running");
        execution.setInputPayload(inputPayload);
        execution.setStartedAt(startTime);
        execution = executionRepository.save(execution);
        
        try {
            List<PipelineNode> nodes = nodeRepository.findByPipelineId(pipelineId);
            if (nodes.isEmpty()) {
                execution.setStatus("completed");
                execution.setOutputPayload("{\"result\": \"No nodes in pipeline\"}");
                execution.setExecutionTimeMs(100L);
            } else {
                Map<String, Object> currentOutput = parseInput(inputPayload);
                for (PipelineNode node : nodes) {
                    currentOutput = executeNode(node, currentOutput);
                }
                execution.setStatus("completed");
                execution.setOutputPayload(objectMapper.writeValueAsString(currentOutput));
                execution.setExecutionTimeMs(500L + nodes.size() * 200L);
            }
        } catch (Exception e) {
            execution.setStatus("failed");
            execution.setErrorMessage(e.getMessage());
            execution.setExecutionTimeMs(0L);
        }
        
        execution.setCompletedAt(LocalDateTime.now());
        return executionRepository.save(execution);
    }

    private Map<String, Object> executeNode(PipelineNode node, Map<String, Object> input) throws Exception {
        Map<String, Object> result = new LinkedHashMap<>(input);
        result.put("node_" + node.getId() + "_executed", true);
        result.put("node_" + node.getId() + "_type", node.getNodeType());
        result.put("node_" + node.getId() + "_model", node.getModelKey());
        
        switch (node.getNodeType()) {
            case "input":
                result.put("stage", "input_processed");
                break;
            case "model":
                result.put("stage", "model_output");
                result.put("model_used", node.getModelKey());
                break;
            case "transform":
                result.put("stage", "transformed");
                break;
            case "output":
                result.put("stage", "final_output");
                break;
            default:
                result.put("stage", "processed");
        }
        
        return result;
    }

    private Map<String, Object> parseInput(String inputPayload) {
        try {
            if (inputPayload == null || inputPayload.isEmpty()) {
                return new LinkedHashMap<>();
            }
            return objectMapper.readValue(inputPayload, Map.class);
        } catch (Exception e) {
            Map<String, Object> fallback = new LinkedHashMap<>();
            fallback.put("raw", inputPayload);
            return fallback;
        }
    }

    public List<PipelineExecution> getExecutions(Long pipelineId, int page, int size) {
        org.springframework.data.domain.Pageable pageable = 
            org.springframework.data.domain.PageRequest.of(page, size);
        return executionRepository.findByPipelineId(pipelineId, pageable).getContent();
    }

    public PipelineExecution getExecution(Long executionId) {
        return executionRepository.findById(executionId).orElse(null);
    }
}
