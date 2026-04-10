package com.aimanage.service;

import com.aimanage.entity.Incident;
import com.aimanage.entity.IncidentPostmortem;
import com.aimanage.entity.IncidentTimeline;
import com.aimanage.repository.IncidentPostmortemRepository;
import com.aimanage.repository.IncidentRepository;
import com.aimanage.repository.IncidentTimelineRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class IncidentService {
    private static final Logger log = LoggerFactory.getLogger(IncidentService.class);
    
    @Autowired
    private IncidentRepository incidentRepository;
    
    @Autowired
    private IncidentTimelineRepository timelineRepository;
    
    @Autowired
    private IncidentPostmortemRepository postmortemRepository;
    
    public Incident createIncident(Incident incident) {
        if (incident.getIncidentKey() == null || incident.getIncidentKey().isEmpty()) {
            incident.setIncidentKey("INC-" + System.currentTimeMillis());
        }
        incident.setStatus("OPEN");
        incident.setCreatedAt(LocalDateTime.now());
        incident.setUpdatedAt(LocalDateTime.now());
        log.info("Creating incident: {} ({})", incident.getTitle(), incident.getIncidentKey());
        Incident saved = incidentRepository.save(incident);
        
        addTimelineEntry(saved.getId(), "status_change", null, "OPEN", 
                incident.getReporterId(), incident.getReporterName(), "System", false);
        
        return saved;
    }
    
    public Incident updateIncident(Long id, Incident incident) {
        Incident existing = incidentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found: " + id));
        
        String oldStatus = existing.getStatus();
        String newStatus = incident.getStatus();
        
        existing.setTitle(incident.getTitle());
        existing.setDescription(incident.getDescription());
        existing.setSeverity(incident.getSeverity());
        existing.setPriority(incident.getPriority());
        existing.setIncidentType(incident.getIncidentType());
        existing.setAffectedService(incident.getAffectedService());
        existing.setAffectedComponent(incident.getAffectedComponent());
        existing.setAssignedTo(incident.getAssignedTo());
        existing.setAssignedName(incident.getAssignedName());
        existing.setStatus(incident.getStatus());
        
        if ("RESOLVED".equals(newStatus) && !"RESOLVED".equals(oldStatus)) {
            existing.setResolvedAt(LocalDateTime.now());
            if (existing.getCreatedAt() != null) {
                long minutes = ChronoUnit.MINUTES.between(existing.getCreatedAt(), existing.getResolvedAt());
                existing.setDurationMinutes((int) minutes);
            }
            log.info("Incident {} resolved after {} minutes", id, existing.getDurationMinutes());
        }
        
        if ("CLOSED".equals(newStatus) && !"CLOSED".equals(oldStatus)) {
            existing.setClosedAt(LocalDateTime.now());
        }
        
        existing.setUpdatedAt(LocalDateTime.now());
        log.info("Updating incident: {}", id);
        Incident updated = incidentRepository.save(existing);
        
        if (!newStatus.equals(oldStatus)) {
            addTimelineEntry(id, "status_change", oldStatus, newStatus,
                    incident.getAssignedTo(), incident.getAssignedName(), "Status Update", false);
        }
        
        return updated;
    }
    
    public void deleteIncident(Long id) {
        log.info("Deleting incident: {}", id);
        incidentRepository.deleteById(id);
    }
    
    public Incident getIncident(Long id) {
        return incidentRepository.findById(id).orElse(null);
    }
    
    public Incident getIncidentByKey(String key) {
        return incidentRepository.findByIncidentKey(key).orElse(null);
    }
    
    public Page<Incident> listIncidents(Pageable pageable) {
        return incidentRepository.findAllByOrderByCreatedAtDesc(pageable);
    }
    
    public Page<Incident> listIncidentsByStatus(String status, Pageable pageable) {
        return incidentRepository.findByStatusOrderByCreatedAtDesc(status, pageable);
    }
    
    public Page<Incident> listIncidentsBySeverity(String severity, Pageable pageable) {
        return incidentRepository.findBySeverityOrderByCreatedAtDesc(severity, pageable);
    }
    
    public Incident assignIncident(Long id, Long assigneeId, String assigneeName, Long actorId, String actorName) {
        Incident incident = incidentRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found: " + id));
        
        String oldAssignee = incident.getAssignedName();
        incident.setAssignedTo(assigneeId);
        incident.setAssignedName(assigneeName);
        incident.setUpdatedAt(LocalDateTime.now());
        
        log.info("Assigning incident {} to {} ({})", id, assigneeName, assigneeId);
        Incident updated = incidentRepository.save(incident);
        
        addTimelineEntry(id, "assignment", oldAssignee, assigneeName,
                actorId, actorName, "Reassigned", false);
        
        return updated;
    }
    
    public IncidentTimeline addTimelineEntry(Long incidentId, String timelineType, 
            String oldValue, String newValue, Long actorId, String actorName,
            String content, boolean isInternal) {
        IncidentTimeline entry = new IncidentTimeline();
        entry.setIncidentId(incidentId);
        entry.setTimelineType(timelineType);
        entry.setOldValue(oldValue);
        entry.setNewValue(newValue);
        entry.setActorId(actorId);
        entry.setActorName(actorName);
        entry.setContent(content);
        entry.setIsInternal(isInternal);
        entry.setCreatedAt(LocalDateTime.now());
        
        log.debug("Adding timeline entry for incident {}: {}", incidentId, timelineType);
        return timelineRepository.save(entry);
    }
    
    public List<IncidentTimeline> getTimeline(Long incidentId) {
        return timelineRepository.findByIncidentIdOrderByCreatedAtAsc(incidentId);
    }
    
    public IncidentPostmortem createPostmortem(Long incidentId, IncidentPostmortem postmortem) {
        Incident incident = incidentRepository.findById(incidentId)
                .orElseThrow(() -> new IllegalArgumentException("Incident not found: " + incidentId));
        
        if (postmortemRepository.findByIncidentId(incidentId).isPresent()) {
            throw new IllegalArgumentException("Postmortem already exists for incident: " + incidentId);
        }
        
        postmortem.setIncidentId(incidentId);
        postmortem.setIncidentTitle(incident.getTitle());
        postmortem.setStatus("DRAFT");
        
        if (incident.getCreatedAt() != null && incident.getResolvedAt() != null) {
            long detectMinutes = 0;
            long resolveMinutes = ChronoUnit.MINUTES.between(incident.getCreatedAt(), incident.getResolvedAt());
            postmortem.setTimeToResolveMinutes((int) resolveMinutes);
            postmortem.setTimeToDetectMinutes((int) detectMinutes);
        }
        
        log.info("Creating postmortem for incident: {}", incidentId);
        return postmortemRepository.save(postmortem);
    }
    
    public IncidentPostmortem updatePostmortem(Long id, IncidentPostmortem postmortem) {
        IncidentPostmortem existing = postmortemRepository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Postmortem not found: " + id));
        
        existing.setSummary(postmortem.getSummary());
        existing.setImpact(postmortem.getImpact());
        existing.setRootCause(postmortem.getRootCause());
        existing.setTimelineDetail(postmortem.getTimelineDetail());
        existing.setLessonsLearned(postmortem.getLessonsLearned());
        existing.setActionItems(postmortem.getActionItems());
        existing.setContributingFactors(postmortem.getContributingFactors());
        existing.setDetectionMethod(postmortem.getDetectionMethod());
        existing.setStatus(postmortem.getStatus());
        existing.setUpdatedAt(LocalDateTime.now());
        
        log.info("Updating postmortem: {}", id);
        return postmortemRepository.save(existing);
    }
    
    public IncidentPostmortem getPostmortem(Long incidentId) {
        return postmortemRepository.findByIncidentId(incidentId).orElse(null);
    }
    
    public List<IncidentPostmortem> listPostmortems(String status) {
        if (status != null && !status.isEmpty()) {
            return postmortemRepository.findByStatus(status);
        }
        return postmortemRepository.findAll();
    }
    
    public Map<String, Object> getIncidentStats() {
        long total = incidentRepository.count();
        long open = incidentRepository.countByStatus("OPEN");
        long investigating = incidentRepository.countByStatus("INVESTIGATING");
        long resolved = incidentRepository.countByStatus("RESOLVED");
        long p1 = incidentRepository.countBySeverity("P1");
        long p2 = incidentRepository.countBySeverity("P2");
        
        return Map.of(
                "total", total,
                "open", open,
                "investigating", investigating,
                "resolved", resolved,
                "p1", p1,
                "p2", p2
        );
    }
}
