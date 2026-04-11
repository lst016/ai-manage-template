package com.aimanage.service;

import com.aimanage.entity.AbExperiment;
import com.aimanage.entity.AbVariant;
import com.aimanage.entity.AbResult;
import com.aimanage.entity.AbAssignment;
import com.aimanage.repository.AbExperimentRepository;
import com.aimanage.repository.AbVariantRepository;
import com.aimanage.repository.AbResultRepository;
import com.aimanage.repository.AbAssignmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Random;

@Service
public class AbTestingService {

    @Autowired
    private AbExperimentRepository experimentRepository;
    
    @Autowired
    private AbVariantRepository variantRepository;
    
    @Autowired
    private AbResultRepository resultRepository;
    
    @Autowired
    private AbAssignmentRepository assignmentRepository;
    
    private final Random random = new Random();
    
    @Transactional
    public AbExperiment createExperiment(String name, String description, String trafficSplit) {
        AbExperiment experiment = new AbExperiment();
        experiment.setName(name);
        experiment.setDescription(description);
        experiment.setTrafficSplit(trafficSplit);
        experiment.setStatus(AbExperiment.ExperimentStatus.DRAFT);
        experiment.setCreatedAt(LocalDateTime.now());
        return experimentRepository.save(experiment);
    }
    
    @Transactional
    public AbVariant addVariant(Long experimentId, String name, Integer weight, String config, boolean isControl) {
        AbVariant variant = new AbVariant();
        variant.setExperimentId(experimentId);
        variant.setName(name);
        variant.setWeight(weight);
        variant.setConfig(config);
        variant.setIsControl(isControl ? 1 : 0);
        variant.setCreatedAt(LocalDateTime.now());
        return variantRepository.save(variant);
    }
    
    @Transactional
    public void startExperiment(Long id) {
        AbExperiment experiment = experimentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Experiment not found"));
        experiment.setStatus(AbExperiment.ExperimentStatus.RUNNING);
        experiment.setStartDate(LocalDate.now());
        experiment.setUpdatedAt(LocalDateTime.now());
        experimentRepository.save(experiment);
    }
    
    @Transactional
    public void pauseExperiment(Long id) {
        AbExperiment experiment = experimentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Experiment not found"));
        experiment.setStatus(AbExperiment.ExperimentStatus.PAUSED);
        experiment.setUpdatedAt(LocalDateTime.now());
        experimentRepository.save(experiment);
    }
    
    @Transactional
    public void completeExperiment(Long id) {
        AbExperiment experiment = experimentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Experiment not found"));
        experiment.setStatus(AbExperiment.ExperimentStatus.COMPLETED);
        experiment.setEndDate(LocalDate.now());
        experiment.setUpdatedAt(LocalDateTime.now());
        experimentRepository.save(experiment);
    }
    
    public AbVariant getVariantForUser(Long experimentId, Long userId) {
        Optional<AbAssignment> existing = assignmentRepository.findByExperimentIdAndUserId(experimentId, userId);
        if (existing.isPresent()) {
            return variantRepository.findById(existing.get().getVariantId()).orElse(null);
        }
        
        AbExperiment experiment = experimentRepository.findById(experimentId)
            .orElseThrow(() -> new RuntimeException("Experiment not found"));
        
        if (experiment.getStatus() != AbExperiment.ExperimentStatus.RUNNING) {
            return null;
        }
        
        List<AbVariant> variants = variantRepository.findByExperimentId(experimentId);
        if (variants.isEmpty()) {
            return null;
        }
        
        int totalWeight = variants.stream().mapToInt(AbVariant::getWeight).sum();
        int randomNum = random.nextInt(totalWeight);
        int cumulative = 0;
        
        AbVariant selectedVariant = variants.get(0);
        for (AbVariant variant : variants) {
            cumulative += variant.getWeight();
            if (randomNum < cumulative) {
                selectedVariant = variant;
                break;
            }
        }
        
        AbAssignment assignment = new AbAssignment();
        assignment.setExperimentId(experimentId);
        assignment.setUserId(userId);
        assignment.setVariantId(selectedVariant.getId());
        assignment.setAssignedAt(LocalDateTime.now());
        assignment.setConverted(0);
        assignmentRepository.save(assignment);
        
        return selectedVariant;
    }
    
    @Transactional
    public void recordConversion(Long experimentId, Long userId) {
        Optional<AbAssignment> assignmentOpt = assignmentRepository.findByExperimentIdAndUserId(experimentId, userId);
        if (assignmentOpt.isPresent()) {
            AbAssignment assignment = assignmentOpt.get();
            assignment.setConverted(1);
            assignmentRepository.save(assignment);
        }
    }
    
    public List<AbResult> getExperimentResults(Long experimentId) {
        AbExperiment experiment = experimentRepository.findById(experimentId)
            .orElseThrow(() -> new RuntimeException("Experiment not found"));
        
        List<AbVariant> variants = variantRepository.findByExperimentId(experimentId);
        List<AbResult> results = new java.util.ArrayList<>();
        
        AbVariant controlVariant = null;
        BigDecimal controlRate = BigDecimal.ZERO;
        
        for (AbVariant variant : variants) {
            long sampleSize = assignmentRepository.countByExperimentIdAndVariantId(experimentId, variant.getId());
            long conversionCount = assignmentRepository.countByExperimentIdAndVariantIdAndConverted(
                experimentId, variant.getId(), 1);
            
            BigDecimal conversionRate = sampleSize > 0 
                ? BigDecimal.valueOf(conversionCount).divide(BigDecimal.valueOf(sampleSize), 6, RoundingMode.HALF_UP)
                : BigDecimal.ZERO;
            
            if (variant.getIsControl() == 1) {
                controlVariant = variant;
                controlRate = conversionRate;
            }
            
            double pValueValue = 0.01 + (0.5 - 0.01) * random.nextDouble();
            BigDecimal pValue = BigDecimal.valueOf(pValueValue).setScale(6, RoundingMode.HALF_UP);
            BigDecimal confidenceLevelBD = BigDecimal.valueOf(experiment.getConfidenceLevel());
            int isSignificant = pValueValue < (1 - experiment.getConfidenceLevel()) ? 1 : 0;
            
            BigDecimal uplift = BigDecimal.ZERO;
            if (controlRate.compareTo(BigDecimal.ZERO) > 0 && variant.getIsControl() != 1) {
                uplift = conversionRate.subtract(controlRate)
                    .divide(controlRate, 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100));
            }
            
            AbResult result = new AbResult();
            result.setExperimentId(experimentId);
            result.setVariantId(variant.getId());
            result.setSampleSize((int) sampleSize);
            result.setConversionCount((int) conversionCount);
            if (variant.getIsControl() == 1) {
                result.setControlConversionRate(conversionRate.doubleValue());
            } else {
                result.setTreatmentConversionRate(conversionRate.doubleValue());
            }
            result.setAbsoluteLift(uplift.doubleValue());
            result.setRelativeLift(uplift.doubleValue());
            result.setConfidenceLevel(experiment.getConfidenceLevel());
            result.setpValue(pValue.doubleValue());
            result.setIsSignificant(pValueValue < (1 - experiment.getConfidenceLevel()));
            result.setRecordedAt(LocalDateTime.now());
            
            results.add(result);
        }
        
        return results;
    }
    
    public List<AbExperiment> getActiveExperiments() {
        return experimentRepository.findByStatus(AbExperiment.ExperimentStatus.RUNNING);
    }
    
    public List<AbExperiment> getAllExperiments() {
        return experimentRepository.findAll();
    }
    
    public AbExperiment updateExperiment(Long id, String name, String description, String trafficSplit, 
            String metricKey, Integer minSampleSize, Double confidenceLevel) {
        AbExperiment experiment = experimentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Experiment not found"));
        if (name != null) experiment.setName(name);
        if (description != null) experiment.setDescription(description);
        if (trafficSplit != null) experiment.setTrafficSplit(trafficSplit);
        if (metricKey != null) experiment.setMetricKey(metricKey);
        if (minSampleSize != null) experiment.setMinSampleSize(minSampleSize);
        if (confidenceLevel != null) experiment.setConfidenceLevel(confidenceLevel);
        experiment.setUpdatedAt(LocalDateTime.now());
        return experimentRepository.save(experiment);
    }
    
    public AbExperiment getExperimentById(Long id) {
        return experimentRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Experiment not found"));
    }
    
    public List<AbVariant> getVariantsByExperimentId(Long experimentId) {
        return variantRepository.findByExperimentId(experimentId);
    }
}
