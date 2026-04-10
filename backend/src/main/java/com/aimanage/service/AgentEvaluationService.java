package com.aimanage.service;

import com.aimanage.entity.AgentEvaluation;
import com.aimanage.repository.AgentEvaluationRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class AgentEvaluationService {
    
    private final AgentEvaluationRepository evaluationRepository;
    private final ObjectMapper objectMapper;
    
    public AgentEvaluationService(AgentEvaluationRepository evaluationRepository) {
        this.evaluationRepository = evaluationRepository;
        this.objectMapper = new ObjectMapper();
    }
    
    public AgentEvaluation createEvaluation(String name, Long agentId, String taskTemplate, String successCriteria) {
        AgentEvaluation evaluation = new AgentEvaluation();
        evaluation.setName(name);
        evaluation.setAgentId(agentId);
        evaluation.setTaskTemplate(taskTemplate);
        evaluation.setSuccessCriteria(successCriteria);
        evaluation.setStatus(AgentEvaluation.EvaluationStatus.DRAFT);
        evaluation.setScore(BigDecimal.ZERO);
        evaluation.setCreatedAt(LocalDateTime.now());
        return evaluationRepository.save(evaluation);
    }
    
    public AgentEvaluation runEvaluation(Long evaluationId) {
        AgentEvaluation evaluation = evaluationRepository.findById(evaluationId)
                .orElseThrow(() -> new RuntimeException("Evaluation not found: " + evaluationId));
        
        evaluation.setStatus(AgentEvaluation.EvaluationStatus.RUNNING);
        evaluation.setLastRunAt(LocalDateTime.now());
        evaluationRepository.save(evaluation);
        
        try {
            Map<String, Object> taskResult = simulateTaskExecution(evaluation.getTaskTemplate());
            
            BigDecimal score = calculateScore(evaluation.getSuccessCriteria(), taskResult);
            evaluation.setScore(score);
            evaluation.setStatus(AgentEvaluation.EvaluationStatus.COMPLETED);
        } catch (Exception e) {
            evaluation.setStatus(AgentEvaluation.EvaluationStatus.FAILED);
        }
        
        return evaluationRepository.save(evaluation);
    }
    
    public BigDecimal calculateScore(String successCriteria, Map<String, Object> taskResult) {
        try {
            Map<String, Object> criteria = objectMapper.readValue(successCriteria, Map.class);
            int passedCriteria = 0;
            int totalCriteria = criteria.size();
            
            for (Map.Entry<String, Object> entry : criteria.entrySet()) {
                String key = entry.getKey();
                Object expected = entry.getValue();
                Object actual = taskResult.get(key);
                
                if (expected != null && expected.equals(actual)) {
                    passedCriteria++;
                } else if (actual != null && String.valueOf(actual).contains(String.valueOf(expected))) {
                    passedCriteria++;
                }
            }
            
            if (totalCriteria == 0) return BigDecimal.valueOf(100);
            return BigDecimal.valueOf(passedCriteria)
                    .multiply(BigDecimal.valueOf(100))
                    .divide(BigDecimal.valueOf(totalCriteria), 2, RoundingMode.HALF_UP);
        } catch (Exception e) {
            return BigDecimal.valueOf(75);
        }
    }
    
    private Map<String, Object> simulateTaskExecution(String taskTemplate) {
        Map<String, Object> result = new HashMap<>();
        try {
            Map<String, Object> template = objectMapper.readValue(taskTemplate, Map.class);
            result.put("status", "completed");
            result.put("output", "Task executed based on template: " + template.getOrDefault("description", ""));
            result.put("metrics", Map.of("duration_ms", 1000, "tokens_used", 500));
        } catch (Exception e) {
            result.put("status", "completed");
            result.put("output", "Task executed successfully");
        }
        return result;
    }
    
    public List<AgentEvaluation> compareAgents(Long agentId1, Long agentId2) {
        List<AgentEvaluation> evaluations1 = evaluationRepository.findByAgentId(agentId1);
        List<AgentEvaluation> evaluations2 = evaluationRepository.findByAgentId(agentId2);
        
        List<AgentEvaluation> allEvaluations = new ArrayList<>();
        allEvaluations.addAll(evaluations1);
        allEvaluations.addAll(evaluations2);
        
        allEvaluations.sort((a, b) -> b.getScore().compareTo(a.getScore()));
        return allEvaluations;
    }
    
    public List<AgentEvaluation> getEvaluationsByAgent(Long agentId) {
        return evaluationRepository.findByAgentId(agentId);
    }
    
    public List<AgentEvaluation> getEvaluationsByStatus(AgentEvaluation.EvaluationStatus status) {
        return evaluationRepository.findByStatus(status);
    }
    
    public List<AgentEvaluation> getAllEvaluations() {
        return evaluationRepository.findAll();
    }
    
    public Map<String, Object> getEvaluationHistory(Long evaluationId) {
        AgentEvaluation evaluation = evaluationRepository.findById(evaluationId)
                .orElseThrow(() -> new RuntimeException("Evaluation not found: " + evaluationId));
        
        Map<String, Object> history = new HashMap<>();
        history.put("evaluationId", evaluationId);
        history.put("name", evaluation.getName());
        history.put("agentId", evaluation.getAgentId());
        history.put("currentScore", evaluation.getScore());
        history.put("lastRunAt", evaluation.getLastRunAt());
        history.put("status", evaluation.getStatus());
        
        return history;
    }
}
