package com.aimanage.controller;

import com.aimanage.entity.AiFeedback;
import com.aimanage.entity.AiQueryLog;
import com.aimanage.service.AiFeedbackService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/api/ai-feedback")
@CrossOrigin(origins = "*")
public class AiFeedbackController {
    
    @Autowired
    private AiFeedbackService feedbackService;
    
    @PostMapping("/submit")
    public Map<String, Object> submitFeedback(@RequestBody AiFeedback feedback) {
        AiFeedback saved = feedbackService.submitFeedback(feedback);
        return Map.of("success", true, "id", saved.getId());
    }
    
    @GetMapping("/list")
    public Page<AiFeedback> getFeedbackList(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return feedbackService.getFeedbackList(pageRequest);
    }
    
    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        return feedbackService.getStats();
    }
    
    @PostMapping("/log")
    public Map<String, Object> logQuery(@RequestBody AiQueryLog queryLog) {
        feedbackService.logQuery(queryLog);
        return Map.of("success", true);
    }
    
    @GetMapping("/query-logs")
    public Page<AiQueryLog> getQueryLogs(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        return feedbackService.getQueryLogs(pageRequest);
    }
}
