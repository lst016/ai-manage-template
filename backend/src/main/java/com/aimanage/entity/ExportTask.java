package com.aimanage.entity;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Entity
@Table(name = "export_task")
@Data
@NoArgsConstructor
@AllArgsConstructor
public class ExportTask {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(name = "task_name", length = 200, nullable = false)
    private String taskName;
    
    @Column(name = "file_type", length = 20)
    private String fileType;
    
    @Column(name = "table_name", length = 100)
    private String tableName;
    
    @Column(name = "filter_conditions", columnDefinition = "TEXT")
    private String filterConditions;
    
    @Column(name = "file_path", length = 500)
    private String filePath;
    
    @Column(name = "status", length = 20)
    private String status;
    
    @Column(name = "total_rows")
    private Integer totalRows;
    
    @Column(name = "exported_rows")
    private Integer exportedRows;
    
    @Column(name = "error_message", length = 500)
    private String errorMessage;
    
    @Column(name = "created_at")
    private LocalDateTime createdAt;
    
    @Column(name = "completed_at")
    private LocalDateTime completedAt;
    
    @Column(name = "expire_at")
    private LocalDateTime expireAt;
    
    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
        if (status == null) {
            status = "pending";
        }
        if (totalRows == null) {
            totalRows = 0;
        }
        if (exportedRows == null) {
            exportedRows = 0;
        }
        if (fileType == null) {
            fileType = "xlsx";
        }
    }
}
