package com.aimanage.controller;

import com.aimanage.entity.BackupRecord;
import com.aimanage.entity.ConfigSnapshot;
import com.aimanage.entity.DataMigration;
import com.aimanage.service.BackupService;
import com.aimanage.service.DataMigrationService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/backup")
@CrossOrigin(origins = "*")
public class BackupController {
    
    @Autowired
    private BackupService backupService;
    
    @Autowired
    private DataMigrationService migrationService;
    
    // ========== 备份记录 ==========
    
    @GetMapping("/list")
    public Result<List<BackupRecord>> listBackups() {
        return Result.success(backupService.listBackups());
    }
    
    @GetMapping("/{id}")
    public Result<BackupRecord> getBackup(@PathVariable Long id) {
        return backupService.getBackup(id)
            .map(Result::success)
            .orElse(Result.error("Backup not found"));
    }
    
    @PostMapping("/create")
    public Result<BackupRecord> createBackup(@RequestBody Map<String, Object> req) {
        String backupType = (String) req.get("backupType");
        String filePath = (String) req.get("filePath");
        Long fileSize = req.get("fileSize") != null ? ((Number) req.get("fileSize")).longValue() : null;
        String checksum = (String) req.get("checksum");
        BackupRecord record = backupService.createBackup(backupType, filePath, fileSize, checksum);
        return Result.success(record);
    }
    
    @DeleteMapping("/{id}")
    public Result<Void> deleteBackup(@PathVariable Long id) {
        backupService.deleteBackup(id);
        return Result.success(null);
    }
    
    // ========== 配置快照 ==========
    
    @GetMapping("/snapshot/list")
    public Result<List<ConfigSnapshot>> listSnapshots() {
        return Result.success(backupService.listSnapshots());
    }
    
    @GetMapping("/snapshot/{id}")
    public Result<ConfigSnapshot> getSnapshot(@PathVariable Long id) {
        return backupService.getSnapshot(id)
            .map(Result::success)
            .orElse(Result.error("Snapshot not found"));
    }
    
    @PostMapping("/snapshot/create")
    public Result<ConfigSnapshot> createSnapshot(@RequestBody Map<String, Object> req) {
        String name = (String) req.get("snapshotName");
        String type = (String) req.get("snapshotType");
        String configData = (String) req.get("configData");
        String description = (String) req.get("description");
        ConfigSnapshot snapshot = backupService.createConfigSnapshot(name, type, configData, description);
        return Result.success(snapshot);
    }
    
    @DeleteMapping("/snapshot/{id}")
    public Result<Void> deleteSnapshot(@PathVariable Long id) {
        backupService.deleteSnapshot(id);
        return Result.success(null);
    }
    
    // ========== 数据迁移 ==========
    
    @GetMapping("/migration/list")
    public Result<List<DataMigration>> listMigrations() {
        return Result.success(migrationService.listMigrations());
    }
    
    @GetMapping("/migration/{id}")
    public Result<DataMigration> getMigration(@PathVariable Long id) {
        return migrationService.getMigration(id)
            .map(Result::success)
            .orElse(Result.error("Migration not found"));
    }
    
    @PostMapping("/migration/export")
    public Result<DataMigration> createExport(@RequestBody Map<String, Object> req) {
        String targetEnv = (String) req.get("targetEnvironment");
        DataMigration migration = migrationService.createExportTask(targetEnv);
        return Result.success(migration);
    }
    
    @PostMapping("/migration/import")
    public Result<DataMigration> createImport(@RequestBody Map<String, Object> req) {
        String targetEnv = (String) req.get("targetEnvironment");
        String strategy = (String) req.get("conflictStrategy");
        DataMigration migration = migrationService.createImportTask(targetEnv, strategy);
        return Result.success(migration);
    }
    
    @PostMapping("/migration/{id}/execute-export")
    public Result<DataMigration> executeExport(@PathVariable Long id) {
        DataMigration migration = migrationService.executeExport(id);
        return Result.success(migration);
    }
    
    @PostMapping("/migration/{id}/execute-import")
    public Result<DataMigration> executeImport(@PathVariable Long id) {
        DataMigration migration = migrationService.executeImport(id);
        return Result.success(migration);
    }
    
    @DeleteMapping("/migration/{id}")
    public Result<Void> deleteMigration(@PathVariable Long id) {
        migrationService.deleteMigration(id);
        return Result.success(null);
    }
}
