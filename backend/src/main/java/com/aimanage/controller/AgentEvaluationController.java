package com.aimanage.controller;

import com.aimanage.entity.AgentEvaluation;
import com.aimanage.service.AgentEvaluationService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/agent-evaluation")
@CrossOrigin(origins = "*")
public class AgentEvaluationController {
    
    private final AgentEvaluationService evaluationService;
    
    public AgentEvaluationController(AgentEvaluationService evaluationService) {
        this.evaluationService = evaluationService;
    }
    
    @PostMapping("/create")
    public Result<AgentEvaluation> createEvaluation(@RequestBody Map<String, Object> request) {
        String name = (String) request.get("name");
        Long agentId = ((Number) request.get("agentId")).longValue();
        String taskTemplate = (String) request.get("taskTemplate");
        String successCriteria = (String) request.get("successCriteria");
        
        AgentEvaluation evaluation = evaluationService.createEvaluation(name, agentId, taskTemplate, successCriteria);
        return Result.success(evaluation);
    }
    
    @GetMapping("/list")
    public Result<List<AgentEvaluation>> listEvaluations() {
        return Result.success(evaluationService.getAllEvaluations());
    }
    
    @GetMapping("/{id}")
    public Result<AgentEvaluation> getEvaluation(@PathVariable Long id) {
        return evaluationService.getAllEvaluations().stream()
                .filter(e -> e.getId().equals(id))
                .findFirst()
                .map(Result::success)
                .orElse(Result.error("Evaluation not found"));
    }
    
    @PostMapping("/{id}/run")
    public Result<AgentEvaluation> runEvaluation(@PathVariable Long id) {
        try {
            AgentEvaluation evaluation = evaluationService.runEvaluation(id);
            return Result.success(evaluation);
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }
    
    @GetMapping("/{id}/result")
    public Result<AgentEvaluation> getEvaluationResult(@PathVariable Long id) {
        return evaluationService.getAllEvaluations().stream()
                .filter(e -> e.getId().equals(id))
                .findFirst()
                .map(Result::success)
                .orElse(Result.error("Evaluation not found"));
    }
    
    @GetMapping("/{id}/history")
    public Result<Map<String, Object>> getEvaluationHistory(@PathVariable Long id) {
        try {
            Map<String, Object> history = evaluationService.getEvaluationHistory(id);
            return Result.success(history);
        } catch (RuntimeException e) {
            return Result.error(e.getMessage());
        }
    }
    
    @GetMapping("/agent/{agentId}")
    public Result<List<AgentEvaluation>> getEvaluationsByAgent(@PathVariable Long agentId) {
        return Result.success(evaluationService.getEvaluationsByAgent(agentId));
    }
    
    @GetMapping("/compare/{agentId1}/{agentId2}")
    public Result<List<AgentEvaluation>> compareAgents(@PathVariable Long agentId1, @PathVariable Long agentId2) {
        return Result.success(evaluationService.compareAgents(agentId1, agentId2));
    }
}
