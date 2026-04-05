package com.aimanage.service;

import com.aimanage.dto.ConfigRecommendDTO;
import com.aimanage.entity.ConfigFeedback;
import com.aimanage.entity.PageConfigVersion;
import com.aimanage.repository.ConfigFeedbackRepository;
import com.aimanage.repository.PageConfigVersionRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

/**
 * AI 配置推荐服务
 * 基于 config_feedback 表的统计，给出推荐配置
 */
@Service
public class ConfigRecommendService {
    
    private final ConfigFeedbackRepository feedbackRepository;
    private final PageConfigVersionRepository versionRepository;
    
    public ConfigRecommendService(
            ConfigFeedbackRepository feedbackRepository,
            PageConfigVersionRepository versionRepository) {
        this.feedbackRepository = feedbackRepository;
        this.versionRepository = versionRepository;
    }
    
    /**
     * 获取指定 pageKey 的配置推荐
     */
    public ConfigRecommendDTO getRecommend(String pageKey) {
        ConfigRecommendDTO dto = new ConfigRecommendDTO();
        dto.setPageKey(pageKey);
        
        // 1. 统计 feedback_type 分布
        List<Object[]> feedbackStats = feedbackRepository.countByPageKeyGroupByFeedbackType(pageKey);
        
        int totalCount = 0;
        int acceptCount = 0;
        int modifyCount = 0;
        int rejectCount = 0;
        
        for (Object[] row : feedbackStats) {
            String type = (String) row[0];
            Long count = (Long) row[1];
            totalCount += count.intValue();
            
            if ("accept".equals(type)) {
                acceptCount = count.intValue();
            } else if ("modify".equals(type)) {
                modifyCount = count.intValue();
            } else if ("reject".equals(type)) {
                rejectCount = count.intValue();
            }
        }
        
        dto.setTotalFeedback(totalCount);
        
        if (totalCount > 0) {
            dto.setAcceptRate(Math.round(acceptCount * 100.0 / totalCount * 100.0) / 100.0);
            dto.setModifyRate(Math.round(modifyCount * 100.0 / totalCount * 100.0) / 100.0);
            dto.setRejectRate(Math.round(rejectCount * 100.0 / totalCount * 100.0) / 100.0);
        } else {
            dto.setAcceptRate(0.0);
            dto.setModifyRate(0.0);
            dto.setRejectRate(0.0);
        }
        
        // 2. 获取 rating >= 4 的配置快照
        List<ConfigFeedback> topRatedFeedbacks = feedbackRepository.findByPageKey(pageKey)
                .stream()
                .filter(f -> f.getRating() != null && f.getRating() >= 4)
                .sorted((a, b) -> b.getRating().compareTo(a.getRating()))
                .limit(5)
                .collect(Collectors.toList());
        
        List<ConfigRecommendDTO.TopRatedConfig> topRatedConfigs = new ArrayList<>();
        for (ConfigFeedback feedback : topRatedFeedbacks) {
            ConfigRecommendDTO.TopRatedConfig topConfig = new ConfigRecommendDTO.TopRatedConfig();
            
            // 尝试从 version 表中获取版本号
            List<PageConfigVersion> versions = versionRepository.findByPageKeyOrderByVersionDesc(pageKey);
            Integer version = versions.isEmpty() ? null : versions.get(0).getVersion();
            
            topConfig.setVersion(version);
            topConfig.setRating(feedback.getRating());
            topConfig.setConfigSnapshot(feedback.getAiConfigSnapshot());
            topConfig.setFeedbackType(feedback.getFeedbackType());
            topRatedConfigs.add(topConfig);
        }
        
        dto.setTopRatedConfigs(topRatedConfigs);
        
        return dto;
    }
}
