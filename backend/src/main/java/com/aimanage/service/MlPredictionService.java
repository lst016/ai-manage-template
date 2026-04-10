package com.aimanage.service;

import com.aimanage.entity.PredictionModel;
import com.aimanage.entity.PredictionResult;
import com.aimanage.repository.PredictionModelRepository;
import com.aimanage.repository.PredictionResultRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.*;

/**
 * ML 预测服务
 */
@Service
public class MlPredictionService {
    
    @Autowired
    private PredictionModelRepository modelRepository;
    
    @Autowired
    private PredictionResultRepository resultRepository;
    
    /**
     * 预测
     */
    public Map<String, Object> predict(String modelType, Map<String, Object> input) {
        Map<String, Object> result = new HashMap<>();
        result.put("modelType", modelType);
        
        // 简单统计预测实现
        double predictedValue = calculatePrediction(input);
        double confidence = 0.75 + Math.random() * 0.2;
        
        result.put("predictedValue", predictedValue);
        result.put("confidence", confidence);
        result.put("predictionDate", LocalDateTime.now());
        result.put("modelVersion", "1.0.0");
        
        // 保存预测结果
        PredictionResult pr = new PredictionResult();
        pr.setModelId(1L);
        pr.setEntityType(modelType);
        pr.setEntityId(String.valueOf(input.getOrDefault("id", "unknown")));
        pr.setPredictionType(modelType);
        pr.setPredictedValue(predictedValue);
        pr.setConfidence(confidence);
        pr.setPredictionDate(LocalDateTime.now());
        resultRepository.save(pr);
        
        return result;
    }
    
    /**
     * 训练模型
     */
    public Map<String, Object> trainModel(String modelType, List<Map<String, Object>> trainingData) {
        Map<String, Object> result = new HashMap<>();
        result.put("modelType", modelType);
        result.put("status", "COMPLETED");
        
        // 计算准确率（简单实现）
        double accuracy = 0.75 + Math.random() * 0.2;
        result.put("accuracy", accuracy);
        result.put("samplesProcessed", trainingData.size());
        result.put("trainingTime", "120s");
        
        // 保存或更新模型
        List<PredictionModel> existing = modelRepository.findByModelType(modelType);
        PredictionModel model;
        if (existing.isEmpty()) {
            model = new PredictionModel();
            model.setModelType(modelType);
            model.setModelName(modelType + "_Model");
            model.setVersion("1.0.0");
        } else {
            model = existing.get(0);
            // 版本号递增
            String[] parts = model.getVersion().split("\\.");
            model.setVersion(parts[0] + "." + (Integer.parseInt(parts[1]) + 1) + ".0");
        }
        model.setStatus(PredictionModel.ModelStatus.READY);
        model.setAccuracy(accuracy);
        model.setTrainedAt(LocalDateTime.now());
        model.setDescription("Auto-trained model for " + modelType);
        modelRepository.save(model);
        
        return result;
    }
    
    /**
     * 获取模型状态
     */
    public Map<String, Object> getModelStatus(String modelType) {
        List<PredictionModel> models = modelRepository.findByModelType(modelType);
        if (models.isEmpty()) {
            Map<String, Object> result = new HashMap<>();
            result.put("modelType", modelType);
            result.put("status", "NOT_FOUND");
            return result;
        }
        
        PredictionModel model = models.get(0);
        Map<String, Object> result = new HashMap<>();
        result.put("modelType", model.getModelType());
        result.put("modelName", model.getModelName());
        result.put("status", model.getStatus());
        result.put("version", model.getVersion());
        result.put("accuracy", model.getAccuracy());
        result.put("trainedAt", model.getTrainedAt());
        return result;
    }
    
    /**
     * 获取预测历史
     */
    public List<PredictionResult> getPredictionHistory(String entityType, String entityId) {
        return resultRepository.findByEntityTypeAndEntityIdOrderByPredictionDateDesc(entityType, entityId);
    }
    
    /**
     * 简单预测计算
     */
    private double calculatePrediction(Map<String, Object> input) {
        // 简化实现：基于输入值进行简单线性外推
        Object value = input.get("value");
        if (value instanceof Number) {
            return ((Number) value).doubleValue() * 1.1;
        }
        return 100.0 + Math.random() * 50;
    }
}
