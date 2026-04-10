package com.aimanage.controller;

import com.aimanage.entity.*;
import com.aimanage.service.EvaluationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/agent-evaluation")
public class EvaluationController {
    @Autowired
    private EvaluationService service;

    @PostMapping("/create-new")
    public AgentEvaluation createNew(@RequestBody AgentEvaluation eval) {
        return service.createEvaluation(eval);
    }

    @PostMapping("/{id}/start")
    public AgentEvaluation start(@PathVariable Long id) {
        return service.startEvaluation(id);
    }

    @GetMapping("/list-all")
    public List<AgentEvaluation> listAll(@RequestParam(required = false) Long agentId) {
        return service.listEvaluations(agentId);
    }

    @PostMapping("/{evaluationId}/benchmark")
    public EvaluationBenchmark benchmark(@PathVariable Long evaluationId, @RequestBody EvaluationBenchmark benchmark) {
        return service.addBenchmark(evaluationId, benchmark);
    }

    @GetMapping("/{evaluationId}/benchmarks")
    public List<EvaluationBenchmark> benchmarks(@PathVariable Long evaluationId) {
        return service.getBenchmarks(evaluationId);
    }
}
