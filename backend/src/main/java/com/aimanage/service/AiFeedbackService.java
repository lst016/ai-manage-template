package com.aimanage.service;

import com.aimanage.entity.AiFeedback;
import com.aimanage.entity.AiQueryLog;
import com.aimanage.repository.AiFeedbackRepository;
import com.aimanage.repository.AiQueryLogRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import java.util.HashMap;
import java.util.Map;

@Service
public class AiFeedbackService {
    
    @Autowired
    private AiFeedbackRepository feedbackRepository;
    
    @Autowired
    private AiQueryLogRepository queryLogRepository;
    
    public AiFeedback submitFeedback(AiFeedback feedback) {
        return feedbackRepository.save(feedback);
    }
    
    public Page<AiFeedback> getFeedbackList(Pageable pageable) {
        return feedbackRepository.findAll(pageable);
    }
    
    public Page<AiFeedback> getFeedbackListByUser(Long userId, Pageable pageable) {
        return feedbackRepository.findAll(pageable);
    }
    
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        
        Double avgRating = feedbackRepository.findAverageRating();
        Long thumbsUp = feedbackRepository.countByRating(5);
        Long thumbsDown = feedbackRepository.countByRating(1);
        Long total = feedbackRepository.count();
        
        stats.put("averageRating", avgRating != null ? avgRating : 0.0);
        stats.put("thumbsUp", thumbsUp != null ? thumbsUp : 0);
        stats.put("thumbsDown", thumbsDown != null ? thumbsDown : 0);
        stats.put("totalFeedback", total);
        
        if (total > 0 && thumbsUp != null) {
            stats.put("positiveRate", (double) thumbsUp / total * 100);
        } else {
            stats.put("positiveRate", 0.0);
        }
        
        return stats;
    }
    
    public void logQuery(AiQueryLog queryLog) {
        queryLogRepository.save(queryLog);
    }
    
    public Page<AiQueryLog> getQueryLogs(Pageable pageable) {
        return queryLogRepository.findAll(pageable);
    }
}
