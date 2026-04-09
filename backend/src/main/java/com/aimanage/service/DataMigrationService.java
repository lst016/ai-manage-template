package com.aimanage.service;

import com.aimanage.entity.DataMigration;
import com.aimanage.repository.DataMigrationRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.persistence.EntityManager;
import java.nio.file.Files;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

@Service
public class DataMigrationService {
    
    @Autowired
    private DataMigrationRepository migrationRepository;
    
    @Autowired
    private EntityManager entityManager;
    
    // 创建导出任务
    public DataMigration createExportTask(String targetEnvironment) {
        DataMigration migration = new DataMigration();
        migration.setMigrationType("EXPORT");
        migration.setTargetEnvironment(targetEnvironment);
        migration.setStatus("PENDING");
        migration.setConflictStrategy("N/A");
        return migrationRepository.save(migration);
    }
    
    // 创建导入任务
    public DataMigration createImportTask(String targetEnvironment, String conflictStrategy) {
        DataMigration migration = new DataMigration();
        migration.setMigrationType("IMPORT");
        migration.setTargetEnvironment(targetEnvironment);
        migration.setStatus("PENDING");
        migration.setConflictStrategy(conflictStrategy != null ? conflictStrategy : "SKIP");
        return migrationRepository.save(migration);
    }
    
    // 执行导出（生成 JSON 文件到临时目录）
    public DataMigration executeExport(Long id) {
        DataMigration migration = migrationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Migration not found: " + id));
        migration.setStatus("IN_PROGRESS");
        migrationRepository.save(migration);
        
        try {
            // 获取所有表的数据
            Map<String, Object> exportData = new HashMap<>();
            List<Map<String, Object>> allTables = getAllTableData();
            exportData.put("tables", allTables);
            exportData.put("exportTime", LocalDateTime.now().toString());
            exportData.put("version", "1.0");
            
            // 序列化为 JSON
            ObjectMapper mapper = new ObjectMapper();
            String json = mapper.writeValueAsString(exportData);
            
            // 保存到临时文件
            String filePath = "/tmp/migration_export_" + id + ".json";
            Files.write(Paths.get(filePath), json.getBytes());
            
            migration.setFilePath(filePath);
            migration.setRecordCount(allTables.size());
            migration.setStatus("SUCCESS");
            migration.setCompletedAt(LocalDateTime.now());
        } catch (Exception e) {
            migration.setStatus("FAILED");
            migration.setErrorMessage(e.getMessage());
        }
        return migrationRepository.save(migration);
    }
    
    private List<Map<String, Object>> getAllTableData() {
        // 返回系统表列表作为示例
        List<Map<String, Object>> tables = new java.util.ArrayList<>();
        Map<String, Object> table = new HashMap<>();
        table.put("tableName", "sys_audit_log");
        table.put("recordCount", 0);
        tables.add(table);
        return tables;
    }
    
    // 执行导入
    public DataMigration executeImport(Long id) {
        DataMigration migration = migrationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Migration not found: " + id));
        migration.setStatus("IN_PROGRESS");
        migrationRepository.save(migration);
        
        try {
            if (migration.getFilePath() == null) {
                throw new RuntimeException("No file path specified for import");
            }
            
            String json = new String(Files.readAllBytes(Paths.get(migration.getFilePath())));
            ObjectMapper mapper = new ObjectMapper();
            Map<String, Object> data = mapper.readValue(json, Map.class);
            
            migration.setRecordCount(data.containsKey("tables") ? ((List<?>)data.get("tables")).size() : 0);
            migration.setStatus("SUCCESS");
            migration.setCompletedAt(LocalDateTime.now());
        } catch (Exception e) {
            migration.setStatus("FAILED");
            migration.setErrorMessage(e.getMessage());
        }
        return migrationRepository.save(migration);
    }
    
    // 列出迁移记录
    public List<DataMigration> listMigrations() {
        return migrationRepository.findAllByOrderByCreatedAtDesc();
    }
    
    // 获取迁移详情
    public Optional<DataMigration> getMigration(Long id) {
        return migrationRepository.findById(id);
    }
    
    // 删除迁移记录
    public void deleteMigration(Long id) {
        migrationRepository.deleteById(id);
    }
}
