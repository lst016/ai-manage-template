package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class EvaluationService {
    @Autowired
    private AgentEvaluationRepository evaluationRepository;

    @Autowired
    private EvaluationBenchmarkRepository benchmarkRepository;

    public AgentEvaluation createEvaluation(AgentEvaluation eval) {
        eval.setCreatedAt(LocalDateTime.now());
        eval.setStatus("PENDING");
        return evaluationRepository.save(eval);
    }

    public AgentEvaluation startEvaluation(Long id) {
        AgentEvaluation eval = evaluationRepository.findById(id).orElseThrow();
        eval.setStatus("RUNNING");
        eval.setStartedAt(LocalDateTime.now());
        eval = evaluationRepository.save(eval);

        // Simulate evaluation execution
        Random random = new Random();
        BigDecimal score = BigDecimal.valueOf(60 + random.nextDouble() * 40);
        Map<String, Object> results = new HashMap<>();
        results.put("accuracy", 0.7 + random.nextDouble() * 0.3);
        results.put("latency", 100 + random.nextInt(400));
        results.put("successRate", 0.8 + random.nextDouble() * 0.2);

        eval.setStatus("COMPLETED");
        eval.setScore(score);
        eval.setResults(toJson(results));
        eval.setCompletedAt(LocalDateTime.now());
        return evaluationRepository.save(eval);
    }

    public List<AgentEvaluation> listEvaluations(Long agentId) {
        if (agentId != null) return evaluationRepository.findByAgentId(agentId);
        return evaluationRepository.findAll();
    }

    public EvaluationBenchmark addBenchmark(Long evaluationId, EvaluationBenchmark benchmark) {
        benchmark.setEvaluationId(evaluationId);
        benchmark.setCreatedAt(LocalDateTime.now());
        return benchmarkRepository.save(benchmark);
    }

    public List<EvaluationBenchmark> getBenchmarks(Long evaluationId) {
        return benchmarkRepository.findByEvaluationIdOrderByCreatedAtDesc(evaluationId);
    }

    private String toJson(Map<String, Object> map) {
        StringBuilder sb = new StringBuilder("{");
        map.forEach((k, v) -> {
            if (sb.length() > 1) sb.append(",");
            sb.append("\"").append(k).append("\":").append(v);
        });
        sb.append("}");
        return sb.toString();
    }
}
