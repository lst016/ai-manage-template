package com.aimanage.controller;

import com.aimanage.dto.AiChatRequest;
import com.aimanage.dto.AiChatResponse;
import com.aimanage.dto.GeneratedConfigDTO;
import com.aimanage.dto.GenerateConfigRequest;
import com.aimanage.service.AiChatService;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiChatController {

    private final AiChatService aiChatService;

    public AiChatController(AiChatService aiChatService) {
        this.aiChatService = aiChatService;
    }

    /**
     * 通用 AI 对话接口
     * 支持配置修改意图识别和普通对话
     */
    @PostMapping("/chat")
    public Result<AiChatResponse> chat(@RequestBody AiChatRequest request) {
        // 解析用户意图
        String intent = aiChatService.parseIntent(request.getMessage());

        // 根据意图执行
        if ("config_modify".equals(intent)) {
            // 配置修改
            AiChatResponse response = aiChatService.generateConfigChange(
                request.getMessage(),
                request.getPageConfig()
            );
            return Result.success(response);
        } else {
            // 普通对话
            String reply = aiChatService.chat(request.getMessage(), request.getContext());
            return Result.success(AiChatResponse.builder()
                .message(reply)
                .intent("chat")
                .build());
        }
    }
    
    /**
     * 自然语言生成页面配置
     */
    @PostMapping("/generate")
    public Result<GeneratedConfigDTO> generateConfig(@RequestBody GenerateConfigRequest request) {
        GeneratedConfigDTO config = aiChatService.generateConfigFromNaturalLanguage(
            request.getDescription(),
            request.getDatasourceKey()
        );
        return Result.success(config);
    }
}
