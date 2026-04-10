package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_backup_replication")
@Data
public class BackupReplication {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "snapshot_id")
    private Long snapshotId;
    
    @Column(name = "target_region")
    private String targetRegion;
    
    @Column(name = "replication_status")
    private String replicationStatus; // PENDING, SYNCING, COMPLETED, FAILED, CANCELLED
    
    @Column(name = "replication_progress")
    private Double replicationProgress; // 0.0 - 100.0
    
    @Column(name = "target_path")
    private String targetPath;
    
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    public BackupReplication() {
        this.replicationStatus = "PENDING";
        this.createdAt = LocalDateTime.now();
    }
    
    public BackupReplication(Long snapshotId, String targetRegion) {
        this();
        this.snapshotId = snapshotId;
        this.targetRegion = targetRegion;
    }
}
