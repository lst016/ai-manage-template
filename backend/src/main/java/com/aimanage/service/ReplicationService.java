package com.aimanage.service;

import com.aimanage.entity.BackupReplication;
import com.aimanage.entity.BackupSnapshot;
import com.aimanage.repository.BackupReplicationRepository;
import com.aimanage.repository.BackupSnapshotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReplicationService {
    
    @Autowired
    private BackupReplicationRepository replicationRepository;
    
    @Autowired
    private BackupSnapshotRepository snapshotRepository;
    
    /**
     * List all replications for a snapshot
     */
    public List<Map<String, Object>> listReplications(Long snapshotId) {
        return replicationRepository.findBySnapshotId(snapshotId).stream()
            .map(this::toMap).collect(Collectors.toList());
    }
    
    /**
     * List all replications across all snapshots
     */
    public List<Map<String, Object>> listAllReplications() {
        return replicationRepository.findAll().stream()
            .map(this::toMap).collect(Collectors.toList());
    }
    
    /**
     * Start cross-region replication
     */
    public Map<String, Object> startReplication(Long snapshotId, String targetRegion, Map<String, Object> params) {
        BackupSnapshot snap = snapshotRepository.findById(snapshotId)
            .orElseThrow(() -> new RuntimeException("Snapshot not found: " + snapshotId));
        
        if (!"COMPLETED".equals(snap.getStatus())) {
            throw new RuntimeException("Snapshot must be COMPLETED before replication. Current: " + snap.getStatus());
        }
        
        BackupReplication rep = new BackupReplication();
        rep.setSnapshotId(snapshotId);
        rep.setTargetRegion(targetRegion);
        rep.setReplicationStatus("PENDING");
        rep.setTargetPath(buildTargetPath(snap, targetRegion));
        rep.setCreatedAt(LocalDateTime.now());
        rep = replicationRepository.save(rep);
        
        // Mock: simulate async replication start
        rep.setReplicationStatus("SYNCING");
        rep.setReplicationProgress(0.0);
        rep = replicationRepository.save(rep);
        
        // Simulate progress update (in real impl, this would be async)
        rep.setReplicationProgress(100.0);
        rep.setReplicationStatus("COMPLETED");
        rep.setCompletedAt(LocalDateTime.now());
        rep = replicationRepository.save(rep);
        
        return toMap(rep);
    }
    
    /**
     * Cancel a pending/syncing replication
     */
    public Map<String, Object> cancelReplication(Long replicationId) {
        BackupReplication rep = replicationRepository.findById(replicationId)
            .orElseThrow(() -> new RuntimeException("Replication not found: " + replicationId));
        
        if ("COMPLETED".equals(rep.getReplicationStatus()) || "FAILED".equals(rep.getReplicationStatus())) {
            throw new RuntimeException("Cannot cancel replication in status: " + rep.getReplicationStatus());
        }
        
        rep.setReplicationStatus("CANCELLED");
        rep.setCompletedAt(LocalDateTime.now());
        rep = replicationRepository.save(rep);
        return toMap(rep);
    }
    
    /**
     * Retry a failed replication
     */
    public Map<String, Object> retryReplication(Long replicationId) {
        BackupReplication rep = replicationRepository.findById(replicationId)
            .orElseThrow(() -> new RuntimeException("Replication not found: " + replicationId));
        
        if (!"FAILED".equals(rep.getReplicationStatus()) && !"CANCELLED".equals(rep.getReplicationStatus())) {
            throw new RuntimeException("Can only retry FAILED or CANCELLED replications");
        }
        
        rep.setReplicationStatus("SYNCING");
        rep.setReplicationProgress(0.0);
        rep.setCompletedAt(null);
        rep = replicationRepository.save(rep);
        
        // Simulate completion
        rep.setReplicationProgress(100.0);
        rep.setReplicationStatus("COMPLETED");
        rep.setCompletedAt(LocalDateTime.now());
        rep = replicationRepository.save(rep);
        
        return toMap(rep);
    }
    
    /**
     * Get replication status details
     */
    public Map<String, Object> getReplicationStatus(Long replicationId) {
        BackupReplication rep = replicationRepository.findById(replicationId)
            .orElseThrow(() -> new RuntimeException("Replication not found: " + replicationId));
        return toMap(rep);
    }
    
    private String buildTargetPath(BackupSnapshot snap, String targetRegion) {
        return String.format("/backup/replication/%s/%d/%s",
            targetRegion, snap.getId(), snap.getSnapshotName());
    }
    
    private Map<String, Object> toMap(BackupReplication rep) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", rep.getId());
        m.put("snapshotId", rep.getSnapshotId());
        m.put("targetRegion", rep.getTargetRegion());
        m.put("replicationStatus", rep.getReplicationStatus());
        m.put("replicationProgress", rep.getReplicationProgress());
        m.put("targetPath", rep.getTargetPath());
        m.put("completedAt", rep.getCompletedAt());
        m.put("createdAt", rep.getCreatedAt());
        return m;
    }
}
