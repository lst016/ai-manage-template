package com.aimanage.controller;

import com.aimanage.service.PredictionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/ai/prediction")
public class PredictionController {

    @Autowired
    private PredictionService predictionService;

    @PostMapping("/forecast")
    public ResponseEntity<?> forecast(@RequestBody PredictionRequest request) {
        try {
            PredictionService.PredictionResult result = predictionService.predict(
                request.getData(),
                request.getPeriods() != null ? request.getPeriods() : 3
            );
            
            Map<String, Object> response = new HashMap<>();
            response.put("success", true);
            response.put("data", result);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, Object> error = new HashMap<>();
            error.put("success", false);
            error.put("message", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    public static class PredictionRequest {
        private List<Double> data;
        private Integer periods;

        public List<Double> getData() { return data; }
        public void setData(List<Double> data) { this.data = data; }
        public Integer getPeriods() { return periods; }
        public void setPeriods(Integer periods) { this.periods = periods; }
    }
}
