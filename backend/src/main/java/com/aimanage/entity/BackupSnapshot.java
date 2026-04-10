package com.aimanage.entity;

import lombok.Data;
import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "sys_backup_snapshot")
@Data
public class BackupSnapshot {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "snapshot_name")
    private String snapshotName;
    
    @Column(name = "snapshot_type")
    private String snapshotType; // FULL, INCREMENTAL
    
    @Column(name = "status")
    private String status; // PENDING, RUNNING, COMPLETED, FAILED
    
    @Column(name = "size_bytes")
    private Long sizeBytes;
    
    @Column(name = "storage_path")
    private String storagePath;
    
    @Column(name = "retention_days")
    private Integer retentionDays;
    
    @Column(name = "description")
    private String description;
    
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    public BackupSnapshot() {
        this.status = "PENDING";
        this.createdAt = LocalDateTime.now();
    }
    
    public BackupSnapshot(String snapshotName, String snapshotType) {
        this();
        this.snapshotName = snapshotName;
        this.snapshotType = snapshotType;
    }
}
