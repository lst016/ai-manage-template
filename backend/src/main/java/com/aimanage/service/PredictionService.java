package com.aimanage.service;

import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class PredictionService {

    /**
     * 简单移动平均预测
     * @param historicalData 历史数据点列表
     * @param periods 预测期数
     * @return 预测值列表
     */
    public List<Double> movingAverage(List<Double> historicalData, int periods) {
        List<Double> predictions = new ArrayList<>();
        
        if (historicalData == null || historicalData.isEmpty()) {
            return predictions;
        }
        
        // 计算简单移动平均（窗口=5）
        int window = Math.min(5, historicalData.size());
        double sum = 0;
        for (int i = historicalData.size() - window; i < historicalData.size(); i++) {
            sum += historicalData.get(i);
        }
        double avg = sum / window;
        
        // 预测未来几期（带轻微趋势）
        double lastValue = historicalData.get(historicalData.size() - 1);
        double trend = historicalData.size() >= 2 
            ? lastValue - historicalData.get(historicalData.size() - 2) 
            : 0;
        
        for (int i = 0; i < periods; i++) {
            // 预测值 = 移动平均 + 趋势 * 衰减系数
            double prediction = avg + trend * (1.0 - i * 0.1);
            predictions.add(prediction);
        }
        
        return predictions;
    }

    /**
     * 预测结果封装
     */
    public PredictionResult predict(List<Double> historicalData, int periods) {
        PredictionResult result = new PredictionResult();
        result.setHistoricalData(historicalData);
        result.setPredictedData(movingAverage(historicalData, periods));
        result.setConfidence(calculateConfidence(historicalData));
        return result;
    }

    private double calculateConfidence(List<Double> data) {
        if (data == null || data.size() < 3) return 0.0;
        // 数据量越大，置信度越高
        return Math.min(0.95, 0.5 + data.size() * 0.05);
    }

    public static class PredictionResult {
        private List<Double> historicalData;
        private List<Double> predictedData;
        private double confidence;

        public List<Double> getHistoricalData() { return historicalData; }
        public void setHistoricalData(List<Double> historicalData) { this.historicalData = historicalData; }
        public List<Double> getPredictedData() { return predictedData; }
        public void setPredictedData(List<Double> predictedData) { this.predictedData = predictedData; }
        public double getConfidence() { return confidence; }
        public void setConfidence(double confidence) { this.confidence = confidence; }
    }
}
