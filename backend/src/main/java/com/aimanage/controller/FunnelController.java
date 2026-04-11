package com.aimanage.controller;

import com.aimanage.entity.Funnel;
import com.aimanage.entity.FunnelResult;
import com.aimanage.entity.FunnelStep;
import com.aimanage.entity.RetentionCohort;
import com.aimanage.service.FunnelService;
import com.aimanage.service.RetentionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api")
public class FunnelController {

    @Autowired
    private FunnelService funnelService;

    @Autowired
    private RetentionService retentionService;

    @GetMapping("/funnel/list")
    public Page<Funnel> list(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return funnelService.list(PageRequest.of(page, size, Sort.by("createdAt").descending()));
    }

    @PostMapping("/funnel/create")
    public Funnel create(@RequestBody Funnel funnel) {
        return funnelService.create(funnel);
    }

    @GetMapping("/funnel/{id}")
    public Funnel getById(@PathVariable Long id) {
        return funnelService.getById(id).orElse(null);
    }

    @PutMapping("/funnel/{id}")
    public Funnel update(@PathVariable Long id, @RequestBody Funnel funnel) {
        return funnelService.update(id, funnel);
    }

    @DeleteMapping("/funnel/{id}")
    public void delete(@PathVariable Long id) {
        funnelService.delete(id);
    }

    @GetMapping("/funnel/{id}/steps")
    public List<FunnelStep> getSteps(@PathVariable Long id) {
        return funnelService.getSteps(id);
    }

    @PostMapping("/funnel/{id}/step")
    public FunnelStep addStep(@PathVariable Long id, @RequestBody FunnelStep step) {
        return funnelService.addStep(id, step);
    }

    @PutMapping("/funnel/{id}/steps/reorder")
    public void reorderSteps(@PathVariable Long id, @RequestBody Map<String, List<Long>> body) {
        List<Long> stepIds = body.get("stepIds");
        if (stepIds != null) {
            funnelService.reorderSteps(id, stepIds);
        }
    }

    @PostMapping("/funnel/{id}/analyze")
    public List<FunnelResult> analyze(@PathVariable Long id) {
        return funnelService.analyze(id);
    }

    @GetMapping("/funnel/{id}/results")
    public List<FunnelResult> getResults(@PathVariable Long id) {
        return funnelService.getResults(id);
    }

    @GetMapping("/retention/list")
    public Page<RetentionCohort> listRetention(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return retentionService.list(PageRequest.of(page, size, Sort.by("cohortDate").descending()));
    }

    @PostMapping("/retention/create")
    public RetentionCohort createRetention(@RequestBody RetentionCohort cohort) {
        return retentionService.create(cohort);
    }
}
