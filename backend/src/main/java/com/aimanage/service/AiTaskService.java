package com.aimanage.service;

import com.aimanage.entity.AiTask;
import com.aimanage.repository.AiTaskRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
public class AiTaskService {
    
    private static final String STATUS_PENDING = "PENDING";
    private static final String STATUS_PROCESSING = "PROCESSING";
    private static final String STATUS_SUCCESS = "SUCCESS";
    private static final String STATUS_FAILED = "FAILED";
    private static final String STATUS_CANCELLED = "CANCELLED";
    
    @Autowired
    private AiTaskRepository aiTaskRepository;
    
    @Autowired(required = false)
    private AiChatService aiChatService;
    
    private final ObjectMapper objectMapper = new ObjectMapper();
    
    public AiTask createTask(AiTask task) {
        task.setStatus(STATUS_PENDING);
        task.setProgress(0);
        task.setCreatedAt(LocalDateTime.now());
        return aiTaskRepository.save(task);
    }
    
    public Optional<AiTask> getTask(Long id) {
        return aiTaskRepository.findById(id);
    }
    
    public List<AiTask> listTasks() {
        return aiTaskRepository.findTop50ByOrderByCreatedAtDesc();
    }
    
    @Transactional
    public void cancelTask(Long id) {
        AiTask task = aiTaskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found: " + id));
        if (STATUS_PROCESSING.equals(task.getStatus())) {
            throw new RuntimeException("Cannot cancel task that is currently processing");
        }
        task.setStatus(STATUS_CANCELLED);
        task.setFinishedAt(LocalDateTime.now());
        aiTaskRepository.save(task);
    }
    
    @Transactional
    public void updateProgress(Long id, Integer progress) {
        AiTask task = aiTaskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found: " + id));
        task.setProgress(progress);
        aiTaskRepository.save(task);
    }
    
    @Transactional
    public void completeTask(Long id, String result) {
        AiTask task = aiTaskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found: " + id));
        task.setStatus(STATUS_SUCCESS);
        task.setResult(result);
        task.setProgress(100);
        task.setFinishedAt(LocalDateTime.now());
        aiTaskRepository.save(task);
    }
    
    @Transactional
    public void failTask(Long id, String error) {
        AiTask task = aiTaskRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Task not found: " + id));
        task.setStatus(STATUS_FAILED);
        task.setError(error);
        task.setFinishedAt(LocalDateTime.now());
        aiTaskRepository.save(task);
    }
    
    @Async("taskExecutor")
    public void processPendingTasks() {
        List<AiTask> pendingTasks = aiTaskRepository.findByStatus(STATUS_PENDING);
        for (AiTask task : pendingTasks) {
            processTask(task.getId());
        }
    }
    
    @Async("taskExecutor")
    public void processTask(Long taskId) {
        AiTask task = aiTaskRepository.findById(taskId).orElse(null);
        if (task == null) return;
        
        task.setStatus(STATUS_PROCESSING);
        task.setStartedAt(LocalDateTime.now());
        task.setProgress(0);
        aiTaskRepository.save(task);
        
        try {
            switch (task.getTaskType()) {
                case "report.generate":
                    task.setProgress(50);
                    aiTaskRepository.save(task);
                    String reportResult = objectMapper.writeValueAsString(
                        java.util.Map.of(
                            "report", "Report generated successfully",
                            "generatedAt", LocalDateTime.now().toString()
                        )
                    );
                    completeTask(taskId, reportResult);
                    break;
                    
                case "data.analyze":
                    task.setProgress(50);
                    aiTaskRepository.save(task);
                    String analysisResult = objectMapper.writeValueAsString(
                        java.util.Map.of(
                            "analysis", "Analysis completed",
                            "completedAt", LocalDateTime.now().toString()
                        )
                    );
                    completeTask(taskId, analysisResult);
                    break;
                    
                case "natural.query":
                    if (aiChatService != null) {
                        task.setProgress(50);
                        aiTaskRepository.save(task);
                        try {
                            com.aimanage.dto.NaturalQueryResponse queryResult = 
                                aiChatService.naturalQuery(task.getParams(), null);
                            String resultJson = objectMapper.writeValueAsString(queryResult);
                            completeTask(taskId, resultJson);
                        } catch (Exception e) {
                            failTask(taskId, "Natural query failed: " + e.getMessage());
                        }
                    } else {
                        failTask(taskId, "AiChatService not available");
                    }
                    break;
                    
                default:
                    failTask(taskId, "Unknown task type: " + task.getTaskType());
            }
        } catch (Exception e) {
            failTask(taskId, "Task processing failed: " + e.getMessage());
        }
    }
}
