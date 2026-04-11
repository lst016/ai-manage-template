package com.aimanage.service;

import com.aimanage.entity.AbAssignment;
import com.aimanage.entity.AbExperiment;
import com.aimanage.entity.AbResult;
import com.aimanage.entity.AbVariant;
import com.aimanage.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@Service
@Slf4j
public class AbTestService {

    @Autowired
    private AbExperimentRepository experimentRepository;

    @Autowired
    private AbVariantRepository variantRepository;

    @Autowired
    private AbResultRepository resultRepository;

    @Autowired
    private AbAssignmentRepository assignmentRepository;

    // ==================== Experiment CRUD ====================

    public Page<AbExperiment> listExperiments(Pageable pageable) {
        return experimentRepository.findAll(pageable);
    }

    public List<AbExperiment> listAllExperiments() {
        return experimentRepository.findAllByOrderByCreatedAtDesc();
    }

    public Optional<AbExperiment> getExperiment(Long id) {
        return experimentRepository.findById(id);
    }

    @Transactional
    public AbExperiment createExperiment(AbExperiment experiment) {
        if (experiment.getStatus() == null) {
            experiment.setStatus("DRAFT");
        }
        if (experiment.getConfidenceLevel() == null) {
            experiment.setConfidenceLevel(0.95);
        }
        return experimentRepository.save(experiment);
    }

    @Transactional
    public AbExperiment updateExperiment(Long id, AbExperiment updated) {
        Optional<AbExperiment> existing = experimentRepository.findById(id);
        if (existing.isPresent()) {
            AbExperiment exp = existing.get();
            if (updated.getName() != null) exp.setName(updated.getName());
            if (updated.getDescription() != null) exp.setDescription(updated.getDescription());
            if (updated.getTrafficSplit() != null) exp.setTrafficSplit(updated.getTrafficSplit());
            if (updated.getStatus() != null) exp.setStatus(updated.getStatus());
            if (updated.getStartDate() != null) exp.setStartDate(updated.getStartDate());
            if (updated.getEndDate() != null) exp.setEndDate(updated.getEndDate());
            if (updated.getTargetMetric() != null) exp.setTargetMetric(updated.getTargetMetric());
            if (updated.getConfidenceLevel() != null) exp.setConfidenceLevel(updated.getConfidenceLevel());
            if (updated.getMinSampleSize() != null) exp.setMinSampleSize(updated.getMinSampleSize());
            return experimentRepository.save(exp);
        }
        return null;
    }

    @Transactional
    public boolean deleteExperiment(Long id) {
        if (experimentRepository.existsById(id)) {
            // Delete related data first
            variantRepository.findByExperimentId(id).forEach(v -> variantRepository.delete(v));
            resultRepository.findByExperimentId(id).forEach(r -> resultRepository.delete(r));
            assignmentRepository.findByExperimentIdAndUserId(id, 0L); // placeholder, delete all assignments
            experimentRepository.deleteById(id);
            return true;
        }
        return false;
    }

    // ==================== Experiment Status Control ====================

    @Transactional
    public AbExperiment startExperiment(Long id) {
        Optional<AbExperiment> expOpt = experimentRepository.findById(id);
        if (expOpt.isPresent()) {
            AbExperiment exp = expOpt.get();
            exp.setStatus("RUNNING");
            exp.setStartDate(LocalDate.now());
            return experimentRepository.save(exp);
        }
        return null;
    }

    @Transactional
    public AbExperiment pauseExperiment(Long id) {
        Optional<AbExperiment> expOpt = experimentRepository.findById(id);
        if (expOpt.isPresent()) {
            AbExperiment exp = expOpt.get();
            exp.setStatus("PAUSED");
            return experimentRepository.save(exp);
        }
        return null;
    }

    @Transactional
    public AbExperiment completeExperiment(Long id) {
        Optional<AbExperiment> expOpt = experimentRepository.findById(id);
        if (expOpt.isPresent()) {
            AbExperiment exp = expOpt.get();
            exp.setStatus("COMPLETED");
            exp.setEndDate(LocalDate.now());
            return experimentRepository.save(exp);
        }
        return null;
    }

    // ==================== Variant Management ====================

    public List<AbVariant> getVariants(Long experimentId) {
        return variantRepository.findByExperimentIdOrderByCreatedAtAsc(experimentId);
    }

    @Transactional
    public AbVariant addVariant(Long experimentId, AbVariant variant) {
        Optional<AbExperiment> expOpt = experimentRepository.findById(experimentId);
        if (expOpt.isPresent()) {
            variant.setExperimentId(experimentId);
            // If first variant, mark as control
            List<AbVariant> existing = variantRepository.findByExperimentId(experimentId);
            if (existing.isEmpty()) {
                variant.setIsControl(true);
            }
            return variantRepository.save(variant);
        }
        return null;
    }

    @Transactional
    public AbVariant updateVariant(Long id, AbVariant updated) {
        Optional<AbVariant> existing = variantRepository.findById(id);
        if (existing.isPresent()) {
            AbVariant variant = existing.get();
            if (updated.getName() != null) variant.setName(updated.getName());
            if (updated.getWeight() != null) variant.setWeight(updated.getWeight());
            if (updated.getConfig() != null) variant.setConfig(updated.getConfig());
            if (updated.getIsControl() != null) variant.setIsControl(updated.getIsControl());
            return variantRepository.save(variant);
        }
        return null;
    }

    @Transactional
    public boolean deleteVariant(Long id) {
        if (variantRepository.existsById(id)) {
            variantRepository.deleteById(id);
            return true;
        }
        return false;
    }

    // ==================== Traffic Allocation (Random by Weight) ====================

    @Transactional
    public AbAssignment assignUser(Long experimentId, Long userId) {
        Optional<AbExperiment> expOpt = experimentRepository.findById(experimentId);
        if (expOpt.isEmpty()) {
            return null;
        }

        AbExperiment experiment = expOpt.get();
        if (!"RUNNING".equals(experiment.getStatus())) {
            log.warn("Experiment {} is not running, status: {}", experimentId, experiment.getStatus());
            return null;
        }

        // Check if user already assigned
        Optional<AbAssignment> existing = assignmentRepository.findByExperimentIdAndUserId(experimentId, userId);
        if (existing.isPresent()) {
            return existing.get();
        }

        // Get variants and allocate by weight
        List<AbVariant> variants = variantRepository.findByExperimentId(experimentId);
        if (variants.isEmpty()) {
            log.warn("No variants found for experiment {}", experimentId);
            return null;
        }

        AbVariant selectedVariant = selectVariantByWeight(variants);

        // Create assignment
        AbAssignment assignment = new AbAssignment();
        assignment.setExperimentId(experimentId);
        assignment.setUserId(userId);
        assignment.setVariantId(selectedVariant.getId());
        assignment.setAssignedAt(LocalDateTime.now());

        return assignmentRepository.save(assignment);
    }

    private AbVariant selectVariantByWeight(List<AbVariant> variants) {
        int totalWeight = variants.stream().mapToInt(AbVariant::getWeight).sum();
        if (totalWeight == 0) {
            return variants.get(0); // fallback to first
        }

        int random = new Random().nextInt(totalWeight);
        int cumulative = 0;

        for (AbVariant variant : variants) {
            cumulative += variant.getWeight();
            if (random < cumulative) {
                return variant;
            }
        }
        return variants.get(0);
    }

    public Optional<AbAssignment> getUserAssignment(Long experimentId, Long userId) {
        return assignmentRepository.findByExperimentIdAndUserId(experimentId, userId);
    }

    // ==================== Results & Statistics ====================

    public List<AbResult> getResults(Long experimentId) {
        return resultRepository.findByExperimentIdOrderByRecordedAtDesc(experimentId);
    }

    public Map<String, Object> getStats(Long experimentId) {
        Map<String, Object> stats = new HashMap<>();

        Optional<AbExperiment> expOpt = experimentRepository.findById(experimentId);
        if (expOpt.isEmpty()) {
            return stats;
        }

        AbExperiment experiment = expOpt.get();
        List<AbVariant> variants = variantRepository.findByExperimentId(experimentId);
        List<AbResult> results = resultRepository.findByExperimentId(experimentId);

        stats.put("experiment", experiment);
        stats.put("variants", variants);
        stats.put("results", results);

        // Calculate per-variant stats
        List<Map<String, Object>> variantStats = new ArrayList<>();
        for (AbVariant variant : variants) {
            Map<String, Object> vs = new HashMap<>();
            vs.put("variant", variant);
            long count = assignmentRepository.countByExperimentIdAndVariantId(experimentId, variant.getId());
            vs.put("sampleSize", count);
            variantStats.add(vs);
        }
        stats.put("variantStats", variantStats);

        return stats;
    }

    @Transactional
    public AbResult recordResult(Long experimentId, Long variantId, Integer sampleSize, Double conversionRate) {
        Optional<AbExperiment> expOpt = experimentRepository.findById(experimentId);
        if (expOpt.isEmpty()) {
            return null;
        }

        AbExperiment experiment = expOpt.get();
        List<AbVariant> variants = variantRepository.findByExperimentId(experimentId);

        // Find control variant
        AbVariant controlVariant = null;
        for (AbVariant v : variants) {
            if (Boolean.TRUE.equals(v.getIsControl())) {
                controlVariant = v;
                break;
            }
        }

        // Calculate statistical significance using Z-test
        double pValue = 1.0;
        boolean isSignificant = false;
        double controlConversionRate = 0.0;

        if (controlVariant != null && !controlVariant.getId().equals(variantId)) {
            // Get control data for comparison
            List<AbResult> controlResults = resultRepository.findByExperimentId(experimentId);
            for (AbResult r : controlResults) {
                if (r.getVariantId().equals(controlVariant.getId())) {
                    controlConversionRate = r.getConversionRate();
                    break;
                }
            }

            // Z-test for two proportions
            pValue = calculateZTestPValue(sampleSize, conversionRate, controlConversionRate);
            double confidenceLevel = experiment.getConfidenceLevel() != null ? experiment.getConfidenceLevel() : 0.95;
            isSignificant = pValue < (1 - confidenceLevel);
        }

        // Create result record
        AbResult result = new AbResult();
        result.setExperimentId(experimentId);
        result.setVariantId(variantId);
        result.setSampleSize(sampleSize);
        result.setConversionRate(conversionRate);
        result.setConfidenceLevel(experiment.getConfidenceLevel());
        result.setpValue(pValue);
        result.setIsSignificant(isSignificant);
        result.setControlConversionRate(controlConversionRate);
        result.setRecordedAt(LocalDateTime.now());

        return resultRepository.save(result);
    }

    /**
     * Calculate p-value using Z-test for two proportions
     * p1 = conversion rate 1, n1 = sample size 1
     * p2 = conversion rate 2, n2 = sample size 2
     */
    private double calculateZTestPValue(int n1, double p1, double p2) {
        if (n1 == 0 || p2 == 0) {
            return 1.0;
        }

        double pPooled = (p1 + p2) / 2.0;
        if (pPooled == 0 || pPooled == 1) {
            return 1.0;
        }

        double se = Math.sqrt(pPooled * (1 - pPooled) * (1.0 / n1 + 1.0 / n1)); // simplified, same n
        if (se == 0) {
            return 1.0;
        }

        double z = (p1 - p2) / se;
        
        // Convert z-score to p-value (two-tailed)
        return 2.0 * (1.0 - cumulativeNormal(Math.abs(z)));
    }

    /**
     * Approximation of cumulative distribution function for standard normal distribution
     */
    private double cumulativeNormal(double x) {
        // Using error function approximation
        double a1 = 0.254829592;
        double a2 = -0.284496736;
        double a3 = 1.421413741;
        double a4 = -1.453152027;
        double a5 = 1.061405429;
        double p = 0.3275911;

        int sign = x < 0 ? -1 : 1;
        x = Math.abs(x) / Math.sqrt(2);

        double t = 1.0 / (1.0 + p * x);
        double y = 1.0 - (((((a5 * t + a4) * t) + a3) * t + a2) * t + a1) * t * Math.exp(-x * x);

        return 0.5 * (1.0 + sign * y);
    }

    /**
     * Chi-square test for independence
     */
    public double calculateChiSquarePValue(int[] observed, int[] expected) {
        if (observed.length != expected.length || observed.length < 2) {
            return 1.0;
        }

        double chiSquare = 0.0;
        for (int i = 0; i < observed.length; i++) {
            if (expected[i] > 0) {
                double diff = observed[i] - expected[i];
                chiSquare += (diff * diff) / expected[i];
            }
        }

        // Degrees of freedom = categories - 1
        int df = observed.length - 1;
        return chiSquareToPValue(chiSquare, df);
    }

    private double chiSquareToPValue(double chiSquare, int df) {
        // Simplified chi-square to p-value approximation
        // Using Wilson-Hilferty transformation
        if (df <= 0) return 1.0;
        
        double x = Math.pow(chiSquare / df, 1.0 / 3.0);
        double z = x - (1.0 - 2.0 / (9.0 * df));
        double se = Math.sqrt(2.0 / (9.0 * df));
        
        double zScore = z / se;
        return 2.0 * (1.0 - cumulativeNormal(Math.abs(zScore)));
    }
}
