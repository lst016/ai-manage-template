package com.aimanage.controller;

import com.aimanage.entity.PredictionResult;
import com.aimanage.service.MlPredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

/**
 * ML 预测 Controller
 */
@RestController
@RequestMapping("/api/ml")
public class MlPredictionController {
    
    @Autowired
    private MlPredictionService mlService;
    
    /**
     * 预测
     */
    @PostMapping("/predict")
    public Map<String, Object> predict(@RequestBody Map<String, Object> request) {
        String modelType = (String) request.get("modelType");
        @SuppressWarnings("unchecked")
        Map<String, Object> input = (Map<String, Object>) request.get("input");
        return mlService.predict(modelType, input);
    }
    
    /**
     * 训练模型
     */
    @PostMapping("/train")
    public Map<String, Object> trainModel(@RequestBody Map<String, Object> request) {
        String modelType = (String) request.get("modelType");
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> trainingData = (List<Map<String, Object>>) request.get("trainingData");
        return mlService.trainModel(modelType, trainingData);
    }
    
    /**
     * 获取模型状态
     */
    @GetMapping("/model/{modelType}/status")
    public Map<String, Object> getModelStatus(@PathVariable String modelType) {
        return mlService.getModelStatus(modelType);
    }
    
    /**
     * 获取预测历史
     */
    @GetMapping("/prediction/history")
    public List<PredictionResult> getPredictionHistory(
            @RequestParam String entityType,
            @RequestParam String entityId) {
        return mlService.getPredictionHistory(entityType, entityId);
    }
}
