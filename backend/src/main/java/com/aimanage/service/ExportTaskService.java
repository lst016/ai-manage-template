package com.aimanage.service;

import com.aimanage.entity.ExportTask;
import com.aimanage.repository.ExportTaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ExportTaskService {
    
    @Autowired
    private ExportTaskRepository exportTaskRepository;
    
    public List<ExportTask> list() {
        return exportTaskRepository.findAllByOrderByCreatedAtDesc();
    }
    
    public ExportTask create(ExportTask task) {
        return exportTaskRepository.save(task);
    }
    
    public ExportTask updateStatus(Long id, String status, String filePath) {
        ExportTask task = exportTaskRepository.findById(id).orElse(null);
        if (task != null) {
            task.setStatus(status);
            if (filePath != null) {
                task.setFilePath(filePath);
            }
            if ("completed".equals(status)) {
                task.setCompletedAt(LocalDateTime.now());
            }
            return exportTaskRepository.save(task);
        }
        return null;
    }
    
    public ExportTask incrementProgress(Long id, Integer count) {
        ExportTask task = exportTaskRepository.findById(id).orElse(null);
        if (task != null) {
            task.setExportedRows(task.getExportedRows() + count);
            return exportTaskRepository.save(task);
        }
        return null;
    }
    
    public ExportTask markFailed(Long id, String error) {
        ExportTask task = exportTaskRepository.findById(id).orElse(null);
        if (task != null) {
            task.setStatus("failed");
            task.setErrorMessage(error);
            return exportTaskRepository.save(task);
        }
        return null;
    }
}
