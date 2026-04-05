package com.aimanage.controller;

import com.aimanage.dto.BatchInsight;
import com.aimanage.dto.BatchInsightRequest;
import com.aimanage.dto.RowInsight;
import com.aimanage.dto.RowInsightRequest;
import com.aimanage.service.AiChatService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai/insight")
@CrossOrigin(origins = "*")
public class DataInsightController {

    private final AiChatService aiChatService;

    public DataInsightController(AiChatService aiChatService) {
        this.aiChatService = aiChatService;
    }
    
    /**
     * 选中行数据摘要
     */
    @PostMapping("/row")
    public Result<RowInsight> generateRowInsight(@RequestBody RowInsightRequest request) {
        RowInsight insight = aiChatService.generateRowInsight(
            request.getRowData(),
            request.getColumns()
        );
        return Result.success(insight);
    }
    
    /**
     * 批量行对比分析
     */
    @PostMapping("/batch")
    public Result<BatchInsight> generateBatchInsight(@RequestBody BatchInsightRequest request) {
        BatchInsight insight = aiChatService.generateBatchInsight(
            request.getRows(),
            request.getColumns()
        );
        return Result.success(insight);
    }
}
