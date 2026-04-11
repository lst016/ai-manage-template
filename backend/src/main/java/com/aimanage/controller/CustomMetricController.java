package com.aimanage.controller;

import com.aimanage.entity.CustomMetric;
import com.aimanage.entity.MetricComputation;
import com.aimanage.entity.MetricValue;
import com.aimanage.service.CustomMetricService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/custom-metric")
public class CustomMetricController {

    @Autowired
    private CustomMetricService customMetricService;

    // ==================== CRUD ====================

    @GetMapping("/list")
    public Page<CustomMetric> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "id"));
        return customMetricService.list(pageable);
    }

    @PostMapping("/create")
    public CustomMetric create(@RequestBody CustomMetric metric) {
        return customMetricService.create(metric);
    }

    @GetMapping("/{id}")
    public CustomMetric getById(@PathVariable Long id) {
        return customMetricService.getById(id);
    }

    @PutMapping("/{id}")
    public CustomMetric update(@PathVariable Long id, @RequestBody CustomMetric metric) {
        return customMetricService.update(id, metric);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        customMetricService.delete(id);
    }

    // ==================== Computation ====================

    @PostMapping("/{id}/compute")
    public MetricComputation compute(@PathVariable Long id) {
        return customMetricService.compute(id);
    }

    @PostMapping("/batch-compute")
    public List<MetricComputation> batchCompute(@RequestBody Map<String, List<Long>> request) {
        List<Long> metricIds = request.get("metricIds");
        return customMetricService.batchCompute(metricIds);
    }

    // ==================== History ====================

    @GetMapping("/{id}/history")
    public List<MetricValue> history(
            @PathVariable Long id,
            @RequestParam(required = false) LocalDateTime start,
            @RequestParam(required = false) LocalDateTime end) {
        if (start != null && end != null) {
            return customMetricService.getHistory(id, start, end);
        }
        return customMetricService.getHistoryDesc(id);
    }

    // ==================== Statistics ====================

    @GetMapping("/{id}/stats")
    public Map<String, Object> stats(@PathVariable Long id) {
        return customMetricService.getStats(id);
    }
}
