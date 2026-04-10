package com.aimanage.service;

import com.aimanage.entity.*;
import com.aimanage.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.*;

@Service
public class DataQualityService {
    
    private final DataQualityRuleRepository ruleRepository;
    private final DataQualityResultRepository resultRepository;
    private final DataCatalogTableRepository tableRepository;
    private final DataCatalogFieldRepository fieldRepository;
    
    public DataQualityService(
            DataQualityRuleRepository ruleRepository,
            DataQualityResultRepository resultRepository,
            DataCatalogTableRepository tableRepository,
            DataCatalogFieldRepository fieldRepository) {
        this.ruleRepository = ruleRepository;
        this.resultRepository = resultRepository;
        this.tableRepository = tableRepository;
        this.fieldRepository = fieldRepository;
    }
    
    // ==================== Rule Management ====================
    @Transactional
    public DataQualityRule createRule(String ruleKey, Long tableId, Long fieldId,
            String ruleType, String ruleName, String checkQuery, String dimension,
            BigDecimal thresholdMin, BigDecimal thresholdMax, Long userId) {
        DataQualityRule rule = new DataQualityRule();
        rule.setRuleKey(ruleKey);
        rule.setTableId(tableId);
        rule.setFieldId(fieldId);
        rule.setRuleType(ruleType);
        rule.setRuleName(ruleName);
        rule.setCheckQuery(checkQuery);
        rule.setDimension(dimension);
        rule.setThresholdMin(thresholdMin);
        rule.setThresholdMax(thresholdMax);
        rule.setSeverity("P2");
        rule.setIsActive(true);
        rule.setUserId(userId);
        rule.setCreatedAt(LocalDateTime.now());
        rule.setUpdatedAt(LocalDateTime.now());
        return ruleRepository.save(rule);
    }
    
    public List<DataQualityRule> getAllRules() {
        return ruleRepository.findAll();
    }
    
    public List<DataQualityRule> getRulesByTableId(Long tableId) {
        return ruleRepository.findByTableId(tableId);
    }
    
    public List<DataQualityRule> getRulesByType(String ruleType) {
        return ruleRepository.findByRuleType(ruleType);
    }
    
    public Optional<DataQualityRule> getRuleById(Long id) {
        return ruleRepository.findById(id);
    }
    
    @Transactional
    public void deleteRule(Long id) {
        ruleRepository.deleteById(id);
    }
    
    // ==================== Execute Quality Check ====================
    @Transactional
    public DataQualityResult executeCheck(Long ruleId, Long userId) {
        Optional<DataQualityRule> ruleOpt = ruleRepository.findById(ruleId);
        if (ruleOpt.isEmpty()) {
            throw new RuntimeException("Rule not found: " + ruleId);
        }
        
        DataQualityRule rule = ruleOpt.get();
        DataQualityResult result = new DataQualityResult();
        result.setRuleId(ruleId);
        result.setCheckAt(LocalDateTime.now());
        result.setUserId(userId);
        result.setCreatedAt(LocalDateTime.now());
        
        long startTime = System.currentTimeMillis();
        
        try {
            // Simulate check execution (in real implementation, execute the checkQuery)
            // For demo, calculate score based on rule type
            BigDecimal score = calculateScore(rule);
            
            result.setScore(score);
            result.setTotalCount(1000L);
            result.setPassCount(score.multiply(BigDecimal.valueOf(10)).longValue());
            result.setFailCount(BigDecimal.valueOf(1000)
                .subtract(score.multiply(BigDecimal.valueOf(10))).longValue());
            result.setFailPercentage(BigDecimal.valueOf(100).subtract(score));
            
            if (score.compareTo(BigDecimal.valueOf(95)) >= 0) {
                result.setStatus("PASS");
            } else if (score.compareTo(BigDecimal.valueOf(80)) >= 0) {
                result.setStatus("WARN");
            } else {
                result.setStatus("FAIL");
            }
            
            // Update rule last check info
            rule.setLastCheckAt(result.getCheckAt());
            rule.setLastStatus(result.getStatus());
            rule.setLastScore(score);
            rule.setUpdatedAt(LocalDateTime.now());
            ruleRepository.save(rule);
            
        } catch (Exception e) {
            result.setStatus("FAIL");
            result.setScore(BigDecimal.ZERO);
            result.setErrorMessage(e.getMessage());
        }
        
        result.setExecutionTimeMs((int) (System.currentTimeMillis() - startTime));
        return resultRepository.save(result);
    }
    
    private BigDecimal calculateScore(DataQualityRule rule) {
        // Simulate score calculation based on rule type
        // In real implementation, execute the check query
        String ruleType = rule.getRuleType();
        BigDecimal thresholdMin = rule.getThresholdMin();
        BigDecimal thresholdMax = rule.getThresholdMax();
        
        BigDecimal score = BigDecimal.valueOf(95 + new Random().nextInt(5));
        
        if (thresholdMin != null && score.compareTo(thresholdMin) < 0) {
            score = thresholdMin;
        }
        if (thresholdMax != null && score.compareTo(thresholdMax) > 0) {
            score = thresholdMax;
        }
        
        return score.setScale(2, RoundingMode.HALF_UP);
    }
    
    // ==================== Batch Execute ====================
    @Transactional
    public List<DataQualityResult> executeBatchChecks(List<Long> ruleIds, Long userId) {
        List<DataQualityResult> results = new ArrayList<>();
        for (Long ruleId : ruleIds) {
            try {
                results.add(executeCheck(ruleId, userId));
            } catch (Exception e) {
                // continue with other rules
            }
        }
        return results;
    }
    
    // ==================== Quality Dashboard ====================
    public Map<String, Object> getQualityDashboard() {
        Map<String, Object> dashboard = new HashMap<>();
        
        List<DataQualityResult> recentResults = resultRepository.findTop100ByOrderByCheckAtDesc();
        
        long passCount = recentResults.stream().filter(r -> "PASS".equals(r.getStatus())).count();
        long warnCount = recentResults.stream().filter(r -> "WARN".equals(r.getStatus())).count();
        long failCount = recentResults.stream().filter(r -> "FAIL".equals(r.getStatus())).count();
        
        BigDecimal avgScore = recentResults.stream()
            .filter(r -> r.getScore() != null)
            .map(DataQualityResult::getScore)
            .reduce(BigDecimal.ZERO, BigDecimal::add)
            .divide(recentResults.isEmpty() ? BigDecimal.ONE : BigDecimal.valueOf(recentResults.size()), 2, RoundingMode.HALF_UP);
        
        // Group by dimension
        List<DataQualityRule> allRules = ruleRepository.findAll();
        Map<String, Long> byDimension = new HashMap<>();
        for (DataQualityRule rule : allRules) {
            String dim = rule.getDimension() != null ? rule.getDimension() : "UNKNOWN";
            byDimension.put(dim, byDimension.getOrDefault(dim, 0L) + 1);
        }
        
        dashboard.put("totalChecks", recentResults.size());
        dashboard.put("passCount", passCount);
        dashboard.put("warnCount", warnCount);
        dashboard.put("failCount", failCount);
        dashboard.put("avgScore", avgScore);
        dashboard.put("passRate", recentResults.isEmpty() ? BigDecimal.ZERO :
            BigDecimal.valueOf(passCount * 100).divide(BigDecimal.valueOf(recentResults.size()), 2, RoundingMode.HALF_UP));
        dashboard.put("rulesByDimension", byDimension);
        dashboard.put("recentResults", recentResults.stream().limit(20).toList());
        
        return dashboard;
    }
    
    public List<DataQualityResult> getRecentResults(int limit) {
        return resultRepository.findTop100ByOrderByCheckAtDesc()
            .stream().limit(limit).toList();
    }
    
    public List<DataQualityResult> getResultsByRuleId(Long ruleId) {
        return resultRepository.findByRuleIdOrderByCheckAtDesc(ruleId);
    }
}
