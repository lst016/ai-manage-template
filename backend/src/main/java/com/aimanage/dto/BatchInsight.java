package com.aimanage.dto;

import java.util.Map;

/**
 * 批量行对比分析结果
 */
public class BatchInsight {
    
    private int count;                                      // 记录数量
    private Map<String, StatResult> stats;                  // 数值字段统计
    private String comparison;                              // 对比分析文本
    
    public BatchInsight() {}
    
    // Getters and Setters
    public int getCount() { return count; }
    public void setCount(int count) { this.count = count; }
    
    public Map<String, StatResult> getStats() { return stats; }
    public void setStats(Map<String, StatResult> stats) { this.stats = stats; }
    
    public String getComparison() { return comparison; }
    public void setComparison(String comparison) { this.comparison = comparison; }
    
    // Builder
    public static BatchInsightBuilder builder() {
        return new BatchInsightBuilder();
    }
    
    public static class BatchInsightBuilder {
        private int count;
        private Map<String, StatResult> stats;
        private String comparison;
        
        public BatchInsightBuilder count(int count) { this.count = count; return this; }
        public BatchInsightBuilder stats(Map<String, StatResult> stats) { this.stats = stats; return this; }
        public BatchInsightBuilder comparison(String comparison) { this.comparison = comparison; return this; }
        
        public BatchInsight build() {
            BatchInsight insight = new BatchInsight();
            insight.count = this.count;
            insight.stats = this.stats;
            insight.comparison = this.comparison;
            return insight;
        }
    }
    
    /**
     * 统计结果
     */
    public static class StatResult {
        private double sum;     // 总和
        private double avg;     // 平均值
        private double max;     // 最大值
        private double min;     // 最小值
        private int count;      // 有效数量
        
        public StatResult() {}
        
        public StatResult(double sum, double avg, double max, double min, int count) {
            this.sum = sum;
            this.avg = avg;
            this.max = max;
            this.min = min;
            this.count = count;
        }
        
        // Getters and Setters
        public double getSum() { return sum; }
        public void setSum(double sum) { this.sum = sum; }
        
        public double getAvg() { return avg; }
        public void setAvg(double avg) { this.avg = avg; }
        
        public double getMax() { return max; }
        public void setMax(double max) { this.max = max; }
        
        public double getMin() { return min; }
        public void setMin(double min) { this.min = min; }
        
        public int getCount() { return count; }
        public void setCount(int count) { this.count = count; }
        
        public static StatResultBuilder builder() {
            return new StatResultBuilder();
        }
        
        public static class StatResultBuilder {
            private double sum;
            private double avg;
            private double max;
            private double min;
            private int count;
            
            public StatResultBuilder sum(double sum) { this.sum = sum; return this; }
            public StatResultBuilder avg(double avg) { this.avg = avg; return this; }
            public StatResultBuilder max(double max) { this.max = max; return this; }
            public StatResultBuilder min(double min) { this.min = min; return this; }
            public StatResultBuilder count(int count) { this.count = count; return this; }
            
            public StatResult build() {
                return new StatResult(sum, avg, max, min, count);
            }
        }
        
        @Override
        public String toString() {
            return String.format("总和=%.2f, 平均=%.2f, 最大=%.2f, 最小=%.2f", sum, avg, max, min);
        }
    }
}
