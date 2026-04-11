package com.aimanage.controller;

import com.aimanage.entity.AbAssignment;
import com.aimanage.entity.AbExperiment;
import com.aimanage.entity.AbResult;
import com.aimanage.entity.AbVariant;
import com.aimanage.service.AbTestService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/ab-test")
public class AbTestController {

    @Autowired
    private AbTestService abTestService;

    // ==================== Experiment CRUD ====================

    @GetMapping("/list")
    public ResponseEntity<Page<AbExperiment>> listExperiments(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<AbExperiment> experiments = abTestService.listExperiments(pageable);
        return ResponseEntity.ok(experiments);
    }

    @GetMapping("/all")
    public ResponseEntity<List<AbExperiment>> listAllExperiments() {
        List<AbExperiment> experiments = abTestService.listAllExperiments();
        return ResponseEntity.ok(experiments);
    }

    @PostMapping("/create")
    public ResponseEntity<AbExperiment> createExperiment(@RequestBody AbExperiment experiment) {
        AbExperiment created = abTestService.createExperiment(experiment);
        if (created != null) {
            return ResponseEntity.ok(created);
        }
        return ResponseEntity.badRequest().build();
    }

    @GetMapping("/{id}")
    public ResponseEntity<AbExperiment> getExperiment(@PathVariable Long id) {
        Optional<AbExperiment> experiment = abTestService.getExperiment(id);
        return experiment.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/{id}")
    public ResponseEntity<AbExperiment> updateExperiment(
            @PathVariable Long id,
            @RequestBody AbExperiment experiment) {
        AbExperiment updated = abTestService.updateExperiment(id, experiment);
        if (updated != null) {
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteExperiment(@PathVariable Long id) {
        boolean deleted = abTestService.deleteExperiment(id);
        if (deleted) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    // ==================== Experiment Status Control ====================

    @PostMapping("/{id}/start")
    public ResponseEntity<AbExperiment> startExperiment(@PathVariable Long id) {
        AbExperiment experiment = abTestService.startExperiment(id);
        if (experiment != null) {
            return ResponseEntity.ok(experiment);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/pause")
    public ResponseEntity<AbExperiment> pauseExperiment(@PathVariable Long id) {
        AbExperiment experiment = abTestService.pauseExperiment(id);
        if (experiment != null) {
            return ResponseEntity.ok(experiment);
        }
        return ResponseEntity.notFound().build();
    }

    @PostMapping("/{id}/complete")
    public ResponseEntity<AbExperiment> completeExperiment(@PathVariable Long id) {
        AbExperiment experiment = abTestService.completeExperiment(id);
        if (experiment != null) {
            return ResponseEntity.ok(experiment);
        }
        return ResponseEntity.notFound().build();
    }

    // ==================== Variant Management ====================

    @GetMapping("/{id}/variants")
    public ResponseEntity<List<AbVariant>> getVariants(@PathVariable Long id) {
        List<AbVariant> variants = abTestService.getVariants(id);
        return ResponseEntity.ok(variants);
    }

    @PostMapping("/{id}/variant")
    public ResponseEntity<AbVariant> addVariant(
            @PathVariable Long id,
            @RequestBody AbVariant variant) {
        AbVariant created = abTestService.addVariant(id, variant);
        if (created != null) {
            return ResponseEntity.ok(created);
        }
        return ResponseEntity.badRequest().build();
    }

    @PutMapping("/variant/{variantId}")
    public ResponseEntity<AbVariant> updateVariant(
            @PathVariable Long variantId,
            @RequestBody AbVariant variant) {
        AbVariant updated = abTestService.updateVariant(variantId, variant);
        if (updated != null) {
            return ResponseEntity.ok(updated);
        }
        return ResponseEntity.notFound().build();
    }

    @DeleteMapping("/variant/{variantId}")
    public ResponseEntity<Void> deleteVariant(@PathVariable Long variantId) {
        boolean deleted = abTestService.deleteVariant(variantId);
        if (deleted) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }

    // ==================== User Assignment ====================

    @PostMapping("/{id}/assign")
    public ResponseEntity<AbAssignment> assignUser(
            @PathVariable Long id,
            @RequestParam Long userId) {
        AbAssignment assignment = abTestService.assignUser(id, userId);
        if (assignment != null) {
            return ResponseEntity.ok(assignment);
        }
        return ResponseEntity.badRequest().build();
    }

    @GetMapping("/{id}/assignment")
    public ResponseEntity<AbAssignment> getUserAssignment(
            @PathVariable Long id,
            @RequestParam Long userId) {
        Optional<AbAssignment> assignment = abTestService.getUserAssignment(id, userId);
        return assignment.map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    // ==================== Results & Statistics ====================

    @GetMapping("/{id}/results")
    public ResponseEntity<List<AbResult>> getResults(@PathVariable Long id) {
        List<AbResult> results = abTestService.getResults(id);
        return ResponseEntity.ok(results);
    }

    @PostMapping("/{id}/result")
    public ResponseEntity<AbResult> recordResult(
            @PathVariable Long id,
            @RequestParam Long variantId,
            @RequestParam Integer sampleSize,
            @RequestParam Double conversionRate) {
        AbResult result = abTestService.recordResult(id, variantId, sampleSize, conversionRate);
        if (result != null) {
            return ResponseEntity.ok(result);
        }
        return ResponseEntity.badRequest().build();
    }

    @GetMapping("/{id}/stats")
    public ResponseEntity<Map<String, Object>> getStats(@PathVariable Long id) {
        Map<String, Object> stats = abTestService.getStats(id);
        if (stats.isEmpty()) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(stats);
    }
}
