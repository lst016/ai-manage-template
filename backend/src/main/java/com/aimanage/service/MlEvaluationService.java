package com.aimanage.service;

import com.aimanage.entity.MlEvaluation;
import com.aimanage.repository.MlEvaluationRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

@Slf4j
@Service
public class MlEvaluationService {

    private final MlEvaluationRepository evaluationRepository;

    public MlEvaluationService(MlEvaluationRepository evaluationRepository) {
        this.evaluationRepository = evaluationRepository;
    }

    public MlEvaluation createEvaluation(MlEvaluation evaluation) {
        return evaluationRepository.save(evaluation);
    }

    public MlEvaluation getEvaluation(Long id) {
        return evaluationRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Evaluation not found: " + id));
    }

    public MlEvaluation updateEvaluation(Long id, MlEvaluation updates) {
        MlEvaluation evaluation = getEvaluation(id);
        if (updates.getAccuracy() != null) evaluation.setAccuracy(updates.getAccuracy());
        if (updates.getPrecision() != null) evaluation.setPrecision(updates.getPrecision());
        if (updates.getRecall() != null) evaluation.setRecall(updates.getRecall());
        if (updates.getF1() != null) evaluation.setF1(updates.getF1());
        if (updates.getAuc() != null) evaluation.setAuc(updates.getAuc());
        if (updates.getRmse() != null) evaluation.setRmse(updates.getRmse());
        if (updates.getConfusionMatrix() != null) evaluation.setConfusionMatrix(updates.getConfusionMatrix());
        return evaluationRepository.save(evaluation);
    }

    public void deleteEvaluation(Long id) {
        evaluationRepository.deleteById(id);
    }

    public List<MlEvaluation> listByJobId(Long jobId) {
        return evaluationRepository.findByJobId(jobId);
    }

    public List<MlEvaluation> listByModelId(Long modelId) {
        return evaluationRepository.findByModelId(modelId);
    }

    public List<MlEvaluation> getAllEvaluations() {
        return evaluationRepository.findAll();
    }

    public Map<String, Object> getStatistics(List<MlEvaluation> evaluations) {
        Map<String, Object> stats = new HashMap<>();
        if (evaluations.isEmpty()) {
            stats.put("count", 0);
            return stats;
        }
        double avgAccuracy = evaluations.stream().filter(e -> e.getAccuracy() != null)
                .mapToDouble(MlEvaluation::getAccuracy).average().orElse(0);
        double avgPrecision = evaluations.stream().filter(e -> e.getPrecision() != null)
                .mapToDouble(MlEvaluation::getPrecision).average().orElse(0);
        double avgRecall = evaluations.stream().filter(e -> e.getRecall() != null)
                .mapToDouble(MlEvaluation::getRecall).average().orElse(0);
        double avgF1 = evaluations.stream().filter(e -> e.getF1() != null)
                .mapToDouble(MlEvaluation::getF1).average().orElse(0);
        double avgAuc = evaluations.stream().filter(e -> e.getAuc() != null)
                .mapToDouble(MlEvaluation::getAuc).average().orElse(0);
        double avgRmse = evaluations.stream().filter(e -> e.getRmse() != null)
                .mapToDouble(MlEvaluation::getRmse).average().orElse(0);
        stats.put("count", evaluations.size());
        stats.put("avgAccuracy", avgAccuracy);
        stats.put("avgPrecision", avgPrecision);
        stats.put("avgRecall", avgRecall);
        stats.put("avgF1", avgF1);
        stats.put("avgAuc", avgAuc);
        stats.put("avgRmse", avgRmse);
        return stats;
    }
}
