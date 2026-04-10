package com.aimanage.service;

import com.aimanage.entity.AiAgent;
import com.aimanage.entity.AiAgentExecution;
import com.aimanage.repository.AiAgentRepository;
import com.aimanage.repository.AiAgentExecutionRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class AgentStudioService {
    
    @Autowired
    private AiAgentRepository agentRepository;
    
    @Autowired
    private AiAgentExecutionRepository executionRepository;
    
    // Agent CRUD
    public List<AiAgent> findAllAgents() {
        return agentRepository.findAll();
    }
    
    public List<AiAgent> findActiveAgents() {
        return agentRepository.findByIsActiveTrue();
    }
    
    public AiAgent findAgentById(Long id) {
        return agentRepository.findById(id).orElse(null);
    }
    
    public AiAgent createAgent(AiAgent agent) {
        agent.setIsActive(true);
        agent.setExecutionCount(0);
        agent.setSuccessRate(BigDecimal.ZERO);
        agent.setAvgDurationMs(0);
        agent.setCreatedAt(LocalDateTime.now());
        agent.setUpdatedAt(LocalDateTime.now());
        return agentRepository.save(agent);
    }
    
    public AiAgent updateAgent(Long id, AiAgent agent) {
        AiAgent existing = findAgentById(id);
        if (existing == null) return null;
        existing.setName(agent.getName());
        existing.setDescription(agent.getDescription());
        existing.setModelKey(agent.getModelKey());
        existing.setSystemPrompt(agent.getSystemPrompt());
        existing.setTools(agent.getTools());
        existing.setKnowledgeBaseIds(agent.getKnowledgeBaseIds());
        existing.setUpdatedAt(LocalDateTime.now());
        return agentRepository.save(existing);
    }
    
    public void deleteAgent(Long id) {
        agentRepository.deleteById(id);
    }
    
    public AiAgent toggleAgentActive(Long id) {
        AiAgent agent = findAgentById(id);
        if (agent != null) {
            agent.setIsActive(!agent.getIsActive());
            agent.setUpdatedAt(LocalDateTime.now());
            return agentRepository.save(agent);
        }
        return null;
    }
    
    // Execution
    public AiAgentExecution createExecution(Long agentId, String inputMessage) {
        AiAgent agent = findAgentById(agentId);
        if (agent == null) return null;
        
        AiAgentExecution execution = new AiAgentExecution();
        execution.setAgentId(agentId);
        execution.setInputMessage(inputMessage);
        execution.setStatus("running");
        execution.setCreatedAt(LocalDateTime.now());
        return executionRepository.save(execution);
    }
    
    public AiAgentExecution completeExecution(Long executionId, String outputMessage, int durationMs, int tokensUsed) {
        AiAgentExecution execution = executionRepository.findById(executionId).orElse(null);
        if (execution == null) return null;
        
        execution.setOutputMessage(outputMessage);
        execution.setStatus("completed");
        execution.setDurationMs(durationMs);
        execution.setTokensUsed(tokensUsed);
        executionRepository.save(execution);
        
        // 更新 Agent 统计
        updateAgentStats(execution.getAgentId());
        return execution;
    }
    
    public AiAgentExecution failExecution(Long executionId, String errorMessage) {
        AiAgentExecution execution = executionRepository.findById(executionId).orElse(null);
        if (execution == null) return null;
        
        execution.setStatus("failed");
        execution.setErrorMessage(errorMessage);
        executionRepository.save(execution);
        
        updateAgentStats(execution.getAgentId());
        return execution;
    }
    
    public List<AiAgentExecution> getExecutionHistory(Long agentId, int limit) {
        if (limit > 0) {
            return executionRepository.findTop10ByAgentIdOrderByCreatedAtDesc(agentId);
        }
        return executionRepository.findByAgentIdOrderByCreatedAtDesc(agentId);
    }
    
    public AiAgentExecution getExecutionById(Long id) {
        return executionRepository.findById(id).orElse(null);
    }
    
    private void updateAgentStats(Long agentId) {
        AiAgent agent = findAgentById(agentId);
        if (agent == null) return;
        
        List<AiAgentExecution> history = executionRepository.findByAgentIdOrderByCreatedAtDesc(agentId);
        if (history.isEmpty()) return;
        
        int count = history.size();
        int successCount = (int) history.stream().filter(e -> "completed".equals(e.getStatus())).count();
        int totalDuration = history.stream()
            .filter(e -> e.getDurationMs() != null)
            .mapToInt(AiAgentExecution::getDurationMs)
            .sum();
        
        agent.setExecutionCount(count);
        agent.setSuccessRate(BigDecimal.valueOf(successCount * 100.0 / count).setScale(2, RoundingMode.HALF_UP));
        agent.setAvgDurationMs(count > 0 ? totalDuration / count : 0);
        agent.setUpdatedAt(LocalDateTime.now());
        agentRepository.save(agent);
    }
    
    // 执行 Agent（模拟 AI 调用）
    public String executeAgent(Long agentId, String userMessage) {
        AiAgent agent = findAgentById(agentId);
        if (agent == null) return null;
        
        long startTime = System.currentTimeMillis();
        
        // 创建执行记录
        AiAgentExecution execution = createExecution(agentId, userMessage);
        
        try {
            // 模拟 AI 响应（实际项目中应调用 AI API）
            String systemPrompt = agent.getSystemPrompt() != null ? agent.getSystemPrompt() : "You are a helpful AI assistant.";
            String response = "AI Response from " + agent.getName() + ":\n\n" +
                "Based on the system prompt: \"" + systemPrompt + "\"\n\n" +
                "User asked: " + userMessage + "\n\n" +
                "This is a simulated response. In production, this would call the configured AI model.";
            
            int duration = (int) (System.currentTimeMillis() - startTime);
            int tokens = response.length() / 2;
            
            completeExecution(execution.getId(), response, duration, tokens);
            return response;
            
        } catch (Exception e) {
            failExecution(execution.getId(), e.getMessage());
            return "Error: " + e.getMessage();
        }
    }
}
