package com.aimanage.dto;

import java.util.List;

/**
 * AI 配置推荐结果 DTO
 * 基于 config_feedback 表的统计，给出推荐配置
 */
public class ConfigRecommendDTO {
    
    private String pageKey;
    private Double acceptRate;      // 接受率
    private Double modifyRate;      // 修改后使用率
    private Double rejectRate;      // 拒绝率
    private Integer totalFeedback;  // 总反馈数
    private List<TopRatedConfig> topRatedConfigs;  // 高评分配置列表
    
    public String getPageKey() { return pageKey; }
    public void setPageKey(String pageKey) { this.pageKey = pageKey; }
    
    public Double getAcceptRate() { return acceptRate; }
    public void setAcceptRate(Double acceptRate) { this.acceptRate = acceptRate; }
    
    public Double getModifyRate() { return modifyRate; }
    public void setModifyRate(Double modifyRate) { this.modifyRate = modifyRate; }
    
    public Double getRejectRate() { return rejectRate; }
    public void setRejectRate(Double rejectRate) { this.rejectRate = rejectRate; }
    
    public Integer getTotalFeedback() { return totalFeedback; }
    public void setTotalFeedback(Integer totalFeedback) { this.totalFeedback = totalFeedback; }
    
    public List<TopRatedConfig> getTopRatedConfigs() { return topRatedConfigs; }
    public void setTopRatedConfigs(List<TopRatedConfig> topRatedConfigs) { this.topRatedConfigs = topRatedConfigs; }
    
    /**
     * 高评分配置项
     */
    public static class TopRatedConfig {
        private Integer version;
        private Integer rating;
        private String configSnapshot;
        private String feedbackType;
        
        public Integer getVersion() { return version; }
        public void setVersion(Integer version) { this.version = version; }
        
        public Integer getRating() { return rating; }
        public void setRating(Integer rating) { this.rating = rating; }
        
        public String getConfigSnapshot() { return configSnapshot; }
        public void setConfigSnapshot(String configSnapshot) { this.configSnapshot = configSnapshot; }
        
        public String getFeedbackType() { return feedbackType; }
        public void setFeedbackType(String feedbackType) { this.feedbackType = feedbackType; }
    }
}
