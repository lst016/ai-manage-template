package com.aimanage.service;

import com.aimanage.entity.CustomMetric;
import com.aimanage.entity.MetricComputation;
import com.aimanage.entity.MetricValue;
import com.aimanage.repository.CustomMetricRepository;
import com.aimanage.repository.MetricComputationRepository;
import com.aimanage.repository.MetricValueRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;

@Slf4j
@Service
public class CustomMetricService {

    @Autowired
    private CustomMetricRepository customMetricRepository;

    @Autowired
    private MetricComputationRepository metricComputationRepository;

    @Autowired
    private MetricValueRepository metricValueRepository;

    // ==================== CRUD Operations ====================

    public CustomMetric create(CustomMetric metric) {
        log.info("Creating custom metric: {}", metric.getName());
        return customMetricRepository.save(metric);
    }

    public CustomMetric update(Long id, CustomMetric metric) {
        CustomMetric existing = customMetricRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Custom metric not found: " + id));
        existing.setName(metric.getName());
        existing.setDescription(metric.getDescription());
        existing.setFormula(metric.getFormula());
        existing.setMetricType(metric.getMetricType());
        existing.setRefreshInterval(metric.getRefreshInterval());
        existing.setStatus(metric.getStatus());
        log.info("Updating custom metric: {}", id);
        return customMetricRepository.save(existing);
    }

    public void delete(Long id) {
        log.info("Deleting custom metric: {}", id);
        customMetricRepository.deleteById(id);
    }

    public CustomMetric getById(Long id) {
        return customMetricRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Custom metric not found: " + id));
    }

    public Page<CustomMetric> list(Pageable pageable) {
        return customMetricRepository.findAll(pageable);
    }

    public List<CustomMetric> listByStatus(String status) {
        return customMetricRepository.findByStatus(status);
    }

    public List<CustomMetric> listByMetricType(String metricType) {
        return customMetricRepository.findByMetricType(metricType);
    }

    // ==================== Metric Computation ====================

    public MetricComputation compute(Long metricId) {
        CustomMetric metric = getById(metricId);
        log.info("Computing metric: {} ({})", metric.getName(), metricId);

        // Simulate computation based on formula
        double computedValue = simulateComputation(metric);

        // Save computation result
        MetricComputation computation = new MetricComputation();
        computation.setMetricId(metricId);
        computation.setValue(computedValue);
        computation.setComputedAt(LocalDateTime.now());
        computation.setDimensions("{}");
        MetricComputation saved = metricComputationRepository.save(computation);

        // Update last computed time
        metric.setLastComputedAt(LocalDateTime.now());
        customMetricRepository.save(metric);

        // Save to history
        MetricValue historyValue = new MetricValue();
        historyValue.setMetricId(metricId);
        historyValue.setValue(computedValue);
        historyValue.setTimestamp(LocalDateTime.now());
        metricValueRepository.save(historyValue);

        log.info("Metric {} computed value: {}", metricId, computedValue);
        return saved;
    }

    public List<MetricComputation> batchCompute(List<Long> metricIds) {
        log.info("Batch computing {} metrics", metricIds.size());
        List<MetricComputation> results = new ArrayList<>();
        for (Long metricId : metricIds) {
            try {
                results.add(compute(metricId));
            } catch (Exception e) {
                log.error("Failed to compute metric {}: {}", metricId, e.getMessage());
            }
        }
        return results;
    }

    /**
     * Simulate metric computation based on metric type and formula
     * In production, this would execute the actual formula/SQL
     */
    private double simulateComputation(CustomMetric metric) {
        String metricType = metric.getMetricType();
        String formula = metric.getFormula();

        // Generate deterministic pseudo-random value based on metric id
        Random random = new Random(metric.getId() != null ? metric.getId() : System.currentTimeMillis());

        switch (metricType != null ? metricType.toUpperCase() : "COUNT") {
            case "RATIO":
                return random.nextDouble();
            case "COUNT":
                return (double) (random.nextInt(1000) + 1);
            case "SUM":
                return (double) (random.nextInt(10000) + 100);
            case "AVG":
                return Math.round((random.nextDouble() * 100) * 100.0) / 100.0;
            case "PERCENTILE":
                return Math.round((random.nextDouble() * 100) * 100.0) / 100.0;
            default:
                return random.nextDouble() * 100;
        }
    }

    // ==================== History ====================

    public List<MetricValue> getHistory(Long metricId, LocalDateTime start, LocalDateTime end) {
        return metricValueRepository.findByMetricIdAndTimestampBetween(metricId, start, end);
    }

    public List<MetricValue> getHistoryDesc(Long metricId) {
        return metricValueRepository.findByMetricIdOrderByTimestampDesc(metricId);
    }

    public List<MetricComputation> getComputationHistory(Long metricId) {
        return metricComputationRepository.findByMetricIdOrderByComputedAtDesc(metricId);
    }

    // ==================== Statistics ====================

    public Map<String, Object> getStats(Long metricId) {
        Map<String, Object> stats = new HashMap<>();

        List<MetricValue> values = metricValueRepository.findByMetricIdOrderByTimestampDesc(metricId);

        if (values.isEmpty()) {
            stats.put("avg", 0.0);
            stats.put("max", 0.0);
            stats.put("min", 0.0);
            stats.put("count", 0);
            stats.put("trend", "N/A");
            return stats;
        }

        double sum = 0;
        double max = Double.MIN_VALUE;
        double min = Double.MAX_VALUE;

        for (MetricValue v : values) {
            double val = v.getValue() != null ? v.getValue() : 0;
            sum += val;
            if (val > max) max = val;
            if (val < min) min = val;
        }

        double avg = sum / values.size();

        // Calculate trend
        String trend = "STABLE";
        if (values.size() >= 2) {
            double recent = values.get(0).getValue() != null ? values.get(0).getValue() : 0;
            double older = values.get(values.size() - 1).getValue() != null ? values.get(values.size() - 1).getValue() : 0;
            if (older != 0) {
                double changePercent = ((recent - older) / older) * 100;
                if (changePercent > 5) {
                    trend = "UP";
                } else if (changePercent < -5) {
                    trend = "DOWN";
                }
            }
        }

        stats.put("avg", Math.round(avg * 100.0) / 100.0);
        stats.put("max", Math.round(max * 100.0) / 100.0);
        stats.put("min", Math.round(min * 100.0) / 100.0);
        stats.put("count", values.size());
        stats.put("trend", trend);
        stats.put("sum", Math.round(sum * 100.0) / 100.0);

        return stats;
    }
}
