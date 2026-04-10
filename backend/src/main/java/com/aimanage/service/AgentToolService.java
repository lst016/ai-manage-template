package com.aimanage.service;

import com.aimanage.entity.AgentTool;
import com.aimanage.entity.AgentToolBinding;
import com.aimanage.entity.AgentToolExecution;
import com.aimanage.repository.AgentToolRepository;
import com.aimanage.repository.AgentToolBindingRepository;
import com.aimanage.repository.AgentToolExecutionRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AgentToolService {
    @Autowired
    private AgentToolRepository toolRepository;
    
    @Autowired
    private AgentToolBindingRepository bindingRepository;
    
    @Autowired
    private AgentToolExecutionRepository executionRepository;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    // Tool CRUD
    public List<AgentTool> getAllTools() {
        return toolRepository.findAll();
    }
    
    public List<AgentTool> getActiveTools() {
        return toolRepository.findByStatus("ACTIVE");
    }
    
    public List<AgentTool> getToolsByCategory(String category) {
        return toolRepository.findByCategory(category);
    }
    
    public AgentTool createTool(String name, String description, String category, String paramSchema, String code) {
        AgentTool tool = new AgentTool();
        tool.setName(name);
        tool.setDescription(description);
        tool.setCategory(category != null ? category : "CUSTOM");
        tool.setParamSchema(paramSchema);
        tool.setCode(code);
        tool.setStatus("ACTIVE");
        tool.setCreatedAt(LocalDateTime.now());
        return toolRepository.save(tool);
    }
    
    public AgentTool updateTool(Long id, String name, String description, String category, String paramSchema, String code, String status) {
        AgentTool tool = toolRepository.findById(id).orElse(null);
        if (tool != null) {
            if (name != null) tool.setName(name);
            if (description != null) tool.setDescription(description);
            if (category != null) tool.setCategory(category);
            if (paramSchema != null) tool.setParamSchema(paramSchema);
            if (code != null) tool.setCode(code);
            if (status != null) tool.setStatus(status);
            tool.setUpdatedAt(LocalDateTime.now());
            return toolRepository.save(tool);
        }
        return null;
    }
    
    public void deleteTool(Long id) {
        toolRepository.deleteById(id);
    }
    
    // Tool Binding
    public List<AgentTool> getToolsForAgent(Long agentId) {
        List<AgentToolBinding> bindings = bindingRepository.findByAgentIdAndEnabledTrue(agentId);
        List<AgentTool> tools = new ArrayList<>();
        for (AgentToolBinding binding : bindings) {
            toolRepository.findById(binding.getToolId()).ifPresent(tools::add);
        }
        return tools;
    }
    
    public AgentToolBinding bindTool(Long agentId, Long toolId, String config) {
        // Check if already bound
        Optional<AgentToolBinding> existing = bindingRepository.findByAgentIdAndToolId(agentId, toolId);
        if (existing.isPresent()) {
            return existing.get();
        }
        AgentToolBinding binding = new AgentToolBinding();
        binding.setAgentId(agentId);
        binding.setToolId(toolId);
        binding.setConfig(config);
        binding.setEnabled(true);
        return bindingRepository.save(binding);
    }
    
    public void unbindTool(Long agentId, Long toolId) {
        bindingRepository.findByAgentIdAndToolId(agentId, toolId).ifPresent(bindingRepository::delete);
    }
    
    // Tool Execution
    public AgentToolExecution executeTool(Long agentId, Long toolId, String inputParams) {
        AgentToolExecution execution = new AgentToolExecution();
        execution.setAgentId(agentId);
        execution.setToolId(toolId);
        execution.setExecutionId(UUID.randomUUID().toString());
        execution.setStatus("RUNNING");
        execution.setInputParams(inputParams);
        execution.setExecutedAt(LocalDateTime.now());
        execution = executionRepository.save(execution);
        
        // Simulate tool execution
        try {
            long startTime = System.currentTimeMillis();
            // In production, this would actually execute the tool code
            String result = simulateToolExecution(toolId, inputParams);
            long duration = (int) (System.currentTimeMillis() - startTime);
            
            execution.setStatus("COMPLETED");
            execution.setOutputResult(result);
            execution.setExecutionTimeMs((int) duration);
        } catch (Exception e) {
            execution.setStatus("FAILED");
            execution.setErrorMessage(e.getMessage());
        }
        
        return executionRepository.save(execution);
    }
    
    public List<AgentToolExecution> getExecutionHistory(Long agentId) {
        return executionRepository.findByAgentIdOrderByExecutedAtDesc(agentId);
    }
    
    private String simulateToolExecution(Long toolId, String inputParams) {
        return "{\"success\": true, \"output\": \"Tool executed successfully\"}";
    }
}
