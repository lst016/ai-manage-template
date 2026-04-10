package com.aimanage.service;

import com.aimanage.entity.BackupSnapshot;
import com.aimanage.entity.BackupReplication;
import com.aimanage.repository.BackupSnapshotRepository;
import com.aimanage.repository.BackupReplicationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class BackupService {
    
    @Autowired
    private BackupSnapshotRepository snapshotRepository;
    
    @Autowired
    private BackupReplicationRepository replicationRepository;
    
    public List<Map<String, Object>> listSnapshots() {
        return snapshotRepository.findAllByOrderByCreatedAtDesc().stream()
            .map(this::toMapSnapshot).collect(Collectors.toList());
    }
    
    public Map<String, Object> createSnapshot(Map<String, Object> params) {
        BackupSnapshot snap = new BackupSnapshot();
        snap.setSnapshotName((String) params.get("snapshotName"));
        snap.setSnapshotType((String) params.getOrDefault("snapshotType", "FULL"));
        if (params.get("retentionDays") != null)
            snap.setRetentionDays(((Number) params.get("retentionDays")).intValue());
        if (params.get("description") != null)
            snap.setDescription((String) params.get("description"));
        snap.setStatus("RUNNING");
        snap.setStoragePath("/backup/snapshots/" + System.currentTimeMillis());
        snap.setSizeBytes(1024L * 1024 * 100); // Mock: 100MB
        snap = snapshotRepository.save(snap);
        
        // Mock: 模拟备份完成
        snap.setStatus("COMPLETED");
        snap.setCompletedAt(LocalDateTime.now());
        snap = snapshotRepository.save(snap);
        
        return toMapSnapshot(snap);
    }
    
    public Map<String, Object> getSnapshot(Long id) {
        BackupSnapshot snap = snapshotRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Snapshot not found: " + id));
        return toMapSnapshot(snap);
    }
    
    public Map<String, Object> replicateSnapshot(Long snapshotId, Map<String, Object> params) {
        BackupSnapshot snap = snapshotRepository.findById(snapshotId)
            .orElseThrow(() -> new RuntimeException("Snapshot not found: " + snapshotId));
        String targetRegion = (String) params.get("targetRegion");
        BackupReplication rep = new BackupReplication(snapshotId, targetRegion);
        rep.setTargetPath("/backup/replication/" + targetRegion + "/" + snapshotId);
        rep.setReplicationStatus("SYNCING");
        rep = replicationRepository.save(rep);
        
        // Mock: 模拟同步完成
        rep.setReplicationStatus("COMPLETED");
        rep.setCompletedAt(LocalDateTime.now());
        rep = replicationRepository.save(rep);
        
        Map<String, Object> result = new HashMap<>();
        result.put("id", rep.getId());
        result.put("snapshotId", rep.getSnapshotId());
        result.put("targetRegion", rep.getTargetRegion());
        result.put("replicationStatus", rep.getReplicationStatus());
        result.put("targetPath", rep.getTargetPath());
        result.put("completedAt", rep.getCompletedAt());
        return result;
    }
    
    public List<Map<String, Object>> listReplications(Long snapshotId) {
        return replicationRepository.findBySnapshotId(snapshotId).stream().map(rep -> {
            Map<String, Object> m = new HashMap<>();
            m.put("id", rep.getId());
            m.put("snapshotId", rep.getSnapshotId());
            m.put("targetRegion", rep.getTargetRegion());
            m.put("replicationStatus", rep.getReplicationStatus());
            m.put("targetPath", rep.getTargetPath());
            m.put("completedAt", rep.getCompletedAt());
            return m;
        }).collect(Collectors.toList());
    }
    
    private Map<String, Object> toMapSnapshot(BackupSnapshot snap) {
        Map<String, Object> m = new HashMap<>();
        m.put("id", snap.getId());
        m.put("snapshotName", snap.getSnapshotName());
        m.put("snapshotType", snap.getSnapshotType());
        m.put("status", snap.getStatus());
        m.put("sizeBytes", snap.getSizeBytes());
        m.put("storagePath", snap.getStoragePath());
        m.put("retentionDays", snap.getRetentionDays());
        m.put("description", snap.getDescription());
        m.put("completedAt", snap.getCompletedAt());
        m.put("createdAt", snap.getCreatedAt());
        return m;
    }
}
