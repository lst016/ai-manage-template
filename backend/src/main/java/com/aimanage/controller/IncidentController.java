package com.aimanage.controller;

import com.aimanage.entity.Incident;
import com.aimanage.entity.IncidentPostmortem;
import com.aimanage.entity.IncidentTimeline;
import com.aimanage.service.IncidentService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/incident")
@CrossOrigin(origins = "*")
public class IncidentController {
    
    @Autowired
    private IncidentService incidentService;
    
    @GetMapping("/list")
    public Page<Incident> listIncidents(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String severity) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        if (status != null && !status.isEmpty()) {
            return incidentService.listIncidentsByStatus(status, pageRequest);
        }
        if (severity != null && !severity.isEmpty()) {
            return incidentService.listIncidentsBySeverity(severity, pageRequest);
        }
        return incidentService.listIncidents(pageRequest);
    }
    
    @PostMapping("/create")
    public Map<String, Object> createIncident(@RequestBody Incident incident) {
        Incident created = incidentService.createIncident(incident);
        return Map.of("success", true, "id", created.getId(), "incident", created);
    }
    
    @GetMapping("/{id}")
    public Incident getIncident(@PathVariable Long id) {
        return incidentService.getIncident(id);
    }
    
    @GetMapping("/key/{key}")
    public Incident getIncidentByKey(@PathVariable String key) {
        return incidentService.getIncidentByKey(key);
    }
    
    @PutMapping("/{id}")
    public Map<String, Object> updateIncident(@PathVariable Long id, @RequestBody Incident incident) {
        Incident updated = incidentService.updateIncident(id, incident);
        return Map.of("success", true, "incident", updated);
    }
    
    @DeleteMapping("/{id}")
    public Map<String, Object> deleteIncident(@PathVariable Long id) {
        incidentService.deleteIncident(id);
        return Map.of("success", true);
    }
    
    @PostMapping("/{id}/assign")
    public Map<String, Object> assignIncident(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        Long assigneeId = body.get("assigneeId") != null ? ((Number) body.get("assigneeId")).longValue() : 0L;
        String assigneeName = (String) body.get("assigneeName");
        Long actorId = body.get("actorId") != null ? ((Number) body.get("actorId")).longValue() : 0L;
        String actorName = (String) body.get("actorName");
        Incident updated = incidentService.assignIncident(id, assigneeId, assigneeName, actorId, actorName);
        return Map.of("success", true, "incident", updated);
    }
    
    @GetMapping("/{id}/timeline")
    public List<IncidentTimeline> getTimeline(@PathVariable Long id) {
        return incidentService.getTimeline(id);
    }
    
    @PostMapping("/{id}/timeline")
    public Map<String, Object> addTimeline(
            @PathVariable Long id,
            @RequestBody Map<String, Object> body) {
        String content = (String) body.get("content");
        Long actorId = body.get("actorId") != null ? ((Number) body.get("actorId")).longValue() : 0L;
        String actorName = (String) body.get("actorName");
        Boolean isInternal = body.get("isInternal") != null ? (Boolean) body.get("isInternal") : false;
        IncidentTimeline entry = incidentService.addTimelineEntry(id, "comment", null, null,
                actorId, actorName, content, isInternal);
        return Map.of("success", true, "entry", entry);
    }
    
    @PostMapping("/{id}/postmortem")
    public Map<String, Object> createPostmortem(@PathVariable Long id, @RequestBody IncidentPostmortem postmortem) {
        IncidentPostmortem created = incidentService.createPostmortem(id, postmortem);
        return Map.of("success", true, "id", created.getId(), "postmortem", created);
    }
    
    @GetMapping("/{id}/postmortem")
    public IncidentPostmortem getPostmortem(@PathVariable Long id) {
        return incidentService.getPostmortem(id);
    }
    
    @PutMapping("/postmortem/{postmortemId}")
    public Map<String, Object> updatePostmortem(@PathVariable Long postmortemId, @RequestBody IncidentPostmortem postmortem) {
        IncidentPostmortem updated = incidentService.updatePostmortem(postmortemId, postmortem);
        return Map.of("success", true, "postmortem", updated);
    }
    
    @GetMapping("/postmortem/list")
    public List<IncidentPostmortem> listPostmortems(@RequestParam(required = false) String status) {
        return incidentService.listPostmortems(status);
    }
    
    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return incidentService.getIncidentStats();
    }
}
