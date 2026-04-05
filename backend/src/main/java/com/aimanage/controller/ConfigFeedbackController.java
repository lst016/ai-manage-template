package com.aimanage.controller;

import com.aimanage.entity.ConfigFeedback;
import com.aimanage.repository.ConfigFeedbackRepository;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/ai/feedback")
@CrossOrigin(origins = "*")
public class ConfigFeedbackController {
    
    private final ConfigFeedbackRepository feedbackRepository;
    
    public ConfigFeedbackController(ConfigFeedbackRepository feedbackRepository) {
        this.feedbackRepository = feedbackRepository;
    }
    
    /**
     * 提交反馈
     */
    @PostMapping
    public Result<Long> submitFeedback(@RequestBody ConfigFeedback feedback) {
        try {
            if (feedback.getFeedbackTime() == null) {
                feedback.setFeedbackTime(java.time.LocalDateTime.now());
            }
            ConfigFeedback saved = feedbackRepository.save(feedback);
            return Result.success(saved.getId());
        } catch (Exception e) {
            return Result.error("提交反馈失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取某配置页面的反馈历史
     */
    @GetMapping("/page/{pageKey}")
    public Result<List<ConfigFeedback>> getFeedbackByPage(@PathVariable String pageKey) {
        try {
            List<ConfigFeedback> feedbacks = feedbackRepository.findByPageKey(pageKey);
            return Result.success(feedbacks);
        } catch (Exception e) {
            return Result.error("获取反馈历史失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取模板统计
     */
    @GetMapping("/stats/templates")
    public Result<List<TemplateStats>> getTemplateStats() {
        try {
            List<Object[]> results = feedbackRepository.statsByTemplate();
            List<TemplateStats> stats = results.stream()
                .map(r -> {
                    String templateId = (String) r[0];
                    long acceptCount = ((Number) r[1]).longValue();
                    long totalCount = ((Number) r[2]).longValue();
                    double avgRating = r[3] != null ? ((Number) r[3]).doubleValue() : 0.0;
                    double acceptRate = totalCount > 0 ? (double) acceptCount / totalCount : 0.0;
                    return TemplateStats.builder()
                        .templateId(templateId)
                        .acceptCount(acceptCount)
                        .totalCount(totalCount)
                        .avgRating(avgRating)
                        .acceptRate(acceptRate)
                        .build();
                })
                .collect(Collectors.toList());
            return Result.success(stats);
        } catch (Exception e) {
            return Result.error("获取统计失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取所有反馈记录（分页）
     */
    @GetMapping("/list")
    public Result<List<ConfigFeedback>> listFeedbacks(
            @RequestParam(required = false) String templateId,
            @RequestParam(required = false) String feedbackType,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        try {
            List<ConfigFeedback> feedbacks;
            if (templateId != null) {
                feedbacks = feedbackRepository.findByTemplateId(templateId);
            } else {
                feedbacks = feedbackRepository.findAll();
            }
            return Result.success(feedbacks);
        } catch (Exception e) {
            return Result.error("获取反馈列表失败: " + e.getMessage());
        }
    }
    
    /**
     * 获取单个反馈详情
     */
    @GetMapping("/{id}")
    public Result<ConfigFeedback> getFeedback(@PathVariable Long id) {
        try {
            return feedbackRepository.findById(id)
                .map(Result::success)
                .orElse(Result.error("反馈记录不存在"));
        } catch (Exception e) {
            return Result.error("获取反馈详情失败: " + e.getMessage());
        }
    }
    
    @Data
    @Builder
    public static class TemplateStats {
        private String templateId;
        private Long acceptCount;
        private Long totalCount;
        private Double avgRating;
        private Double acceptRate;
    }
}
