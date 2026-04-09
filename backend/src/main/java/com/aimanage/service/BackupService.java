package com.aimanage.service;

import com.aimanage.entity.BackupRecord;
import com.aimanage.entity.ConfigSnapshot;
import com.aimanage.repository.BackupRecordRepository;
import com.aimanage.repository.ConfigSnapshotRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.List;
import java.util.Optional;

@Service
public class BackupService {
    
    @Autowired
    private BackupRecordRepository backupRecordRepository;
    
    @Autowired
    private ConfigSnapshotRepository snapshotRepository;
    
    // 创建备份记录
    public BackupRecord createBackup(String backupType, String filePath, Long fileSize, String checksum) {
        BackupRecord record = new BackupRecord();
        record.setBackupType(backupType);
        record.setFilePath(filePath);
        record.setFileSize(fileSize);
        record.setChecksum(checksum);
        record.setStatus("SUCCESS");
        return backupRecordRepository.save(record);
    }
    
    // 列出所有备份记录
    public List<BackupRecord> listBackups() {
        return backupRecordRepository.findAllByOrderByCreatedAtDesc();
    }
    
    // 获取备份详情
    public Optional<BackupRecord> getBackup(Long id) {
        return backupRecordRepository.findById(id);
    }
    
    // 删除备份记录
    public void deleteBackup(Long id) {
        backupRecordRepository.deleteById(id);
    }
    
    // 更新备份状态
    public BackupRecord updateStatus(Long id, String status, String errorMessage) {
        BackupRecord record = backupRecordRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Backup record not found: " + id));
        record.setStatus(status);
        if (errorMessage != null) record.setErrorMessage(errorMessage);
        return backupRecordRepository.save(record);
    }
    
    // 创建配置快照
    public ConfigSnapshot createConfigSnapshot(String name, String type, String configData, String description) {
        ConfigSnapshot snapshot = new ConfigSnapshot();
        snapshot.setSnapshotName(name);
        snapshot.setSnapshotType(type);
        snapshot.setConfigData(configData);
        snapshot.setDescription(description);
        return snapshotRepository.save(snapshot);
    }
    
    // 列出配置快照
    public List<ConfigSnapshot> listSnapshots() {
        return snapshotRepository.findAllByOrderByCreatedAtDesc();
    }
    
    // 获取快照详情
    public Optional<ConfigSnapshot> getSnapshot(Long id) {
        return snapshotRepository.findById(id);
    }
    
    // 删除快照
    public void deleteSnapshot(Long id) {
        snapshotRepository.deleteById(id);
    }
}
