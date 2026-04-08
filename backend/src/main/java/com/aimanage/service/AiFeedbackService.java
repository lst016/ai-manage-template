package com.aimanage.service;

import com.aimanage.entity.AiFeedback;
import com.aimanage.repository.AiFeedbackRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.Map;

@Service
public class AiFeedbackService {
    
    @Autowired
    private AiFeedbackRepository aiFeedbackRepository;
    
    // 提交反馈
    @Transactional
    public AiFeedback submitFeedback(AiFeedback feedback) {
        return aiFeedbackRepository.save(feedback);
    }
    
    // 获取反馈列表（分页）
    public Map<String, Object> listFeedbacks(String tableName, int page, int size) {
        PageRequest pageRequest = PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createdAt"));
        Page<AiFeedback> feedbackPage;
        
        if (tableName != null && !tableName.isEmpty()) {
            feedbackPage = aiFeedbackRepository.findByTableName(tableName, pageRequest);
        } else {
            feedbackPage = aiFeedbackRepository.findAll(pageRequest);
        }
        
        Map<String, Object> result = new HashMap<>();
        result.put("data", feedbackPage.getContent());
        result.put("total", feedbackPage.getTotalElements());
        result.put("page", feedbackPage.getNumber());
        result.put("size", feedbackPage.getSize());
        result.put("pages", feedbackPage.getTotalPages());
        return result;
    }
    
    // 获取反馈统计
    public Map<String, Object> getStats() {
        Map<String, Object> stats = new HashMap<>();
        
        long total = aiFeedbackRepository.count();
        stats.put("totalFeedbacks", total);
        
        // 好评数（rating >= 4）
        long thumbsUp = aiFeedbackRepository.countByRatingGreaterThanEqual(4);
        stats.put("thumbsUp", thumbsUp);
        
        // 差评数（rating <= 2）
        long thumbsDown = aiFeedbackRepository.countByRatingLessThanEqual(2);
        stats.put("thumbsDown", thumbsDown);
        
        // 中评数
        long neutral = aiFeedbackRepository.countByRatingBetween(3, 3);
        stats.put("neutral", neutral);
        
        // 好评率
        double positiveRate = total > 0 ? (double) thumbsUp / total * 100 : 0.0;
        stats.put("positiveRate", Math.round(positiveRate * 100.0) / 100.0);
        
        // 平均评分
        Double avgRating = aiFeedbackRepository.findAverageRating();
        stats.put("averageRating", avgRating != null ? Math.round(avgRating * 100.0) / 100.0 : 0.0);
        
        return stats;
    }
    
    // 根据ID获取
    public AiFeedback getById(Long id) {
        return aiFeedbackRepository.findById(id).orElse(null);
    }
    
    // 删除反馈
    @Transactional
    public void deleteById(Long id) {
        aiFeedbackRepository.deleteById(id);
    }
}
