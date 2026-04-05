package com.aimanage.controller;

import com.aimanage.config.AiPromptTemplate;
import com.aimanage.dto.AiChatRequest;
import com.aimanage.dto.AiChatResponse;
import com.aimanage.dto.ConfigModifyResponse;
import com.aimanage.dto.GeneratedConfigDTO;
import com.aimanage.dto.GenerateConfigRequest;
import com.aimanage.dto.ModifyConfigRequest;
import com.aimanage.repository.AiPromptTemplateRepository;
import com.aimanage.service.AiChatService;
import java.util.List;
import java.util.Map;
import com.aimanage.service.ConfigService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/ai")
@CrossOrigin(origins = "*")
public class AiChatController {

    private final AiChatService aiChatService;
    private final ConfigService configService;
    private final ObjectMapper objectMapper = new ObjectMapper();

    @Autowired
    private AiPromptTemplateRepository templateRepository;

    public AiChatController(AiChatService aiChatService, ConfigService configService) {
        this.aiChatService = aiChatService;
        this.configService = configService;
    }

    /**
     * 获取所有提示词模板
     */
    @GetMapping("/templates")
    public Result<List<AiPromptTemplate>> getTemplates() {
        return Result.success(templateRepository.findAll());
    }

    /**
     * 根据 ID 获取提示词模板
     */
    @GetMapping("/templates/{id}")
    public Result<AiPromptTemplate> getTemplate(@PathVariable String id) {
        AiPromptTemplate template = templateRepository.findById(id);
        if (template == null) {
            return Result.error("模板不存在");
        }
        return Result.success(template);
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
    
    /**
     * 配置修改接口（热更新）
     * 解析自然语言修改意图，应用到现有配置，保存并返回新配置
     */
    @PostMapping("/modify")
    public Result<ConfigModifyResponse> modifyConfig(@RequestBody ModifyConfigRequest request) {
        try {
            // 1. 获取当前配置
            var pageOpt = configService.getPageByKey(request.getPageKey());
            if (pageOpt.isEmpty()) {
                return Result.error(404, "页面配置不存在: " + request.getPageKey());
            }
            
            var pageDTO = pageOpt.get();
            Map<String, Object> currentConfig;
            if (pageDTO.getConfig() != null && !pageDTO.getConfig().isEmpty()) {
                currentConfig = objectMapper.readValue(pageDTO.getConfig(), Map.class);
            } else {
                currentConfig = new java.util.LinkedHashMap<>();
            }
            
            // 2. 解析修改意图
            var modifications = aiChatService.parseModifications(request.getMessage(), currentConfig);
            
            if (modifications.isEmpty()) {
                return Result.error(1, "未能识别到有效的配置修改指令，请换种方式描述");
            }
            
            // 3. 应用修改
            Map<String, Object> newConfig = aiChatService.applyModifications(currentConfig, modifications);
            
            // 4. 保存配置
            pageDTO.setConfig(objectMapper.writeValueAsString(newConfig));
            configService.updatePage(request.getPageKey(), pageDTO);
            
            // 5. 返回结果
            return Result.success(ConfigModifyResponse.builder()
                .message("已修改配置")
                .modifications(modifications)
                .newConfig(newConfig)
                .build());
                
        } catch (Exception e) {
            return Result.error(500, "配置修改失败: " + e.getMessage());
        }
    }
}
