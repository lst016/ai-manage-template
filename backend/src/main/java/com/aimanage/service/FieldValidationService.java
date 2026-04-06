package com.aimanage.service;

import com.aimanage.entity.SysValidationRule;
import com.aimanage.repository.SysValidationRuleRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.regex.Pattern;
import java.util.regex.PatternSyntaxException;

/**
 * 字段数据校验服务
 * 支持 REQUIRED/UNIQUE/REGEX/RANGE/LENGTH 五种规则类型
 */
@Service
public class FieldValidationService {

    private static final Logger log = LoggerFactory.getLogger(FieldValidationService.class);

    private final SysValidationRuleRepository validationRuleRepository;
    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public FieldValidationService(SysValidationRuleRepository validationRuleRepository,
                                   JdbcTemplate jdbcTemplate,
                                   ObjectMapper objectMapper) {
        this.validationRuleRepository = validationRuleRepository;
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    /**
     * 单字段校验
     * @param tableName 表名
     * @param fieldName 字段名
     * @param value 要校验的值
     * @return 校验结果 {valid: boolean, message: String}
     */
    public Map<String, Object> validate(String tableName, String fieldName, Object value) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("valid", true);
        result.put("message", null);

        // 查询该字段的所有校验规则
        List<SysValidationRule> rules = validationRuleRepository
            .findByTableNameAndFieldName(tableName, fieldName);

        if (rules.isEmpty()) {
            return result; // 没有规则，默认通过
        }

        for (SysValidationRule rule : rules) {
            Map<String, Object> ruleResult = validateByRule(rule, value);
            if (!(Boolean) ruleResult.get("valid")) {
                result.put("valid", false);
                result.put("message", ruleResult.get("message"));
                return result;
            }
        }

        return result;
    }

    /**
     * 实体级校验（校验多个字段）
     * @param tableName 表名
     * @param data 要校验的数据 (字段名 -> 值)
     * @return 校验结果 {valid: boolean, errors: [{field, message}]}
     */
    public Map<String, Object> validateEntity(String tableName, Map<String, Object> data) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("valid", true);
        result.put("errors", new ArrayList<Map<String, Object>>());

        List<Map<String, Object>> errors = new ArrayList<>();

        // 遍历所有字段进行校验
        for (Map.Entry<String, Object> entry : data.entrySet()) {
            String fieldName = entry.getKey();
            Object value = entry.getValue();

            // 查询该字段的所有校验规则
            List<SysValidationRule> rules = validationRuleRepository
                .findByTableNameAndFieldName(tableName, fieldName);

            for (SysValidationRule rule : rules) {
                Map<String, Object> ruleResult = validateByRule(rule, value);
                if (!(Boolean) ruleResult.get("valid")) {
                    Map<String, Object> error = new LinkedHashMap<>();
                    error.put("field", fieldName);
                    error.put("message", ruleResult.get("message"));
                    errors.add(error);
                }
            }
        }

        if (!errors.isEmpty()) {
            result.put("valid", false);
            result.put("errors", errors);
        }

        return result;
    }

    /**
     * 批量校验（校验多条记录）
     * @param tableName 表名
     * @param records 要校验的记录列表
     * @return 每条记录的校验结果
     */
    public List<Map<String, Object>> validateBatch(String tableName, List<Map<String, Object>> records) {
        List<Map<String, Object>> results = new ArrayList<>();

        for (int i = 0; i < records.size(); i++) {
            Map<String, Object> record = records.get(i);
            Map<String, Object> entityResult = validateEntity(tableName, record);
            
            Map<String, Object> recordResult = new LinkedHashMap<>();
            recordResult.put("index", i);
            recordResult.put("valid", entityResult.get("valid"));
            if (!(Boolean) entityResult.get("valid")) {
                recordResult.put("errors", entityResult.get("errors"));
            }
            results.add(recordResult);
        }

        return results;
    }

    /**
     * 根据规则进行校验
     */
    private Map<String, Object> validateByRule(SysValidationRule rule, Object value) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("valid", true);
        result.put("message", null);

        String ruleType = rule.getRuleType();
        String errorMessage = rule.getErrorMessage();

        try {
            switch (ruleType) {
                case "REQUIRED":
                    return validateRequired(value, errorMessage);
                case "UNIQUE":
                    // UNIQUE需要数据库查询，单独处理
                    return result; // 跳过，下面单独处理
                case "REGEX":
                    return validateRegex(value, rule.getRuleConfig(), errorMessage);
                case "RANGE":
                    return validateRange(value, rule.getRuleConfig(), errorMessage);
                case "LENGTH":
                    return validateLength(value, rule.getRuleConfig(), errorMessage);
                default:
                    log.warn("未知的校验规则类型: {}", ruleType);
            }
        } catch (Exception e) {
            log.error("校验异常: ruleType={}, error={}", ruleType, e.getMessage());
            result.put("valid", false);
            result.put("message", "校验执行异常: " + e.getMessage());
        }

        return result;
    }

    /**
     * 校验必填
     */
    private Map<String, Object> validateRequired(Object value, String errorMessage) {
        Map<String, Object> result = new LinkedHashMap<>();
        
        boolean isEmpty = value == null 
            || (value instanceof String && ((String) value).trim().isEmpty())
            || (value instanceof Collection && ((Collection<?>) value).isEmpty());
        
        if (isEmpty) {
            result.put("valid", false);
            result.put("message", errorMessage != null ? errorMessage : "此字段为必填项");
        } else {
            result.put("valid", true);
        }
        
        return result;
    }

    /**
     * 校验唯一性（数据库查询）
     */
    public Map<String, Object> validateUnique(String tableName, String fieldName, Object value, Long excludeId) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("valid", true);

        if (value == null || (value instanceof String && ((String) value).trim().isEmpty())) {
            return result; // 空值不进行唯一性校验
        }

        try {
            StringBuilder sql = new StringBuilder("SELECT COUNT(*) FROM ");
            sql.append(tableName).append(" WHERE ").append(fieldName).append(" = ?");
            List<Object> params = new ArrayList<>();
            params.add(value);

            if (excludeId != null) {
                sql.append(" AND id != ?");
                params.add(excludeId);
            }

            Integer count = jdbcTemplate.queryForObject(sql.toString(), Integer.class, params.toArray());
            
            if (count != null && count > 0) {
                result.put("valid", false);
                result.put("message", "该值已存在，请使用其他值");
            }
        } catch (Exception e) {
            log.warn("唯一性校验查询失败: {}", e.getMessage());
            // 查询失败不阻塞，允许通过
        }

        return result;
    }

    /**
     * 校验正则表达式
     */
    private Map<String, Object> validateRegex(Object value, String ruleConfig, String errorMessage) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("valid", true);

        if (value == null) {
            return result; // 空值跳过正则校验
        }

        String strValue = value.toString();
        if (strValue.isEmpty()) {
            return result;
        }

        try {
            Map<String, Object> config = parseRuleConfig(ruleConfig);
            String pattern = (String) config.get("pattern");
            
            if (pattern != null && !Pattern.matches(pattern, strValue)) {
                result.put("valid", false);
                result.put("message", errorMessage != null ? errorMessage : "格式不正确");
            }
        } catch (Exception e) {
            log.warn("正则配置解析失败: {}", e.getMessage());
        }

        return result;
    }

    /**
     * 校验范围（数值）
     */
    private Map<String, Object> validateRange(Object value, String ruleConfig, String errorMessage) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("valid", true);

        if (value == null) {
            return result;
        }

        try {
            double numValue = 0;
            if (value instanceof Number) {
                numValue = ((Number) value).doubleValue();
            } else {
                numValue = Double.parseDouble(value.toString());
            }

            Map<String, Object> config = parseRuleConfig(ruleConfig);
            Double min = config.get("min") != null ? ((Number) config.get("min")).doubleValue() : null;
            Double max = config.get("max") != null ? ((Number) config.get("max")).doubleValue() : null;

            boolean valid = true;
            if (min != null && numValue < min) valid = false;
            if (max != null && numValue > max) valid = false;

            if (!valid) {
                result.put("valid", false);
                if (errorMessage != null) {
                    result.put("message", errorMessage);
                } else {
                    StringBuilder msg = new StringBuilder("数值必须在");
                    if (min != null) msg.append(min);
                    msg.append("到");
                    if (max != null) msg.append(max);
                    msg.append("之间");
                    result.put("message", msg.toString());
                }
            }
        } catch (NumberFormatException e) {
            result.put("valid", false);
            result.put("message", "必须是有效数字");
        }

        return result;
    }

    /**
     * 校验长度（字符串）
     */
    private Map<String, Object> validateLength(Object value, String ruleConfig, String errorMessage) {
        Map<String, Object> result = new LinkedHashMap<>();
        result.put("valid", true);

        if (value == null) {
            return result;
        }

        String strValue = value.toString();

        try {
            Map<String, Object> config = parseRuleConfig(ruleConfig);
            Integer min = config.get("min") != null ? ((Number) config.get("min")).intValue() : null;
            Integer max = config.get("max") != null ? ((Number) config.get("max")).intValue() : null;

            boolean valid = true;
            int len = strValue.length();
            if (min != null && len < min) valid = false;
            if (max != null && len > max) valid = false;

            if (!valid) {
                result.put("valid", false);
                if (errorMessage != null) {
                    result.put("message", errorMessage);
                } else {
                    StringBuilder msg = new StringBuilder("长度必须在");
                    if (min != null) msg.append(min);
                    msg.append("到");
                    if (max != null) msg.append(max);
                    msg.append("个字符之间");
                    result.put("message", msg.toString());
                }
            }
        } catch (Exception e) {
            log.warn("长度配置解析失败: {}", e.getMessage());
        }

        return result;
    }

    /**
     * 解析规则配置JSON
     */
    private Map<String, Object> parseRuleConfig(String ruleConfig) {
        if (ruleConfig == null || ruleConfig.isEmpty()) {
            return Collections.emptyMap();
        }
        try {
            return objectMapper.readValue(ruleConfig, new TypeReference<Map<String, Object>>() {});
        } catch (JsonProcessingException e) {
            log.warn("规则配置解析失败: {}", e.getMessage());
            return Collections.emptyMap();
        }
    }

    /**
     * 创建校验规则
     */
    public SysValidationRule createRule(String tableName, String fieldName, String ruleType,
                                         Map<String, Object> config, String errorMessage) {
        SysValidationRule rule = new SysValidationRule();
        rule.setTableName(tableName);
        rule.setFieldName(fieldName);
        rule.setRuleType(ruleType);
        rule.setErrorMessage(errorMessage);
        
        try {
            rule.setRuleConfig(objectMapper.writeValueAsString(config));
        } catch (JsonProcessingException e) {
            rule.setRuleConfig(config.toString());
        }
        
        return validationRuleRepository.save(rule);
    }

    /**
     * 删除校验规则
     */
    public void deleteRule(Long ruleId) {
        validationRuleRepository.deleteById(ruleId);
    }

    /**
     * 获取表的所有校验规则
     */
    public List<SysValidationRule> getRulesByTable(String tableName) {
        return validationRuleRepository.findByTableName(tableName);
    }
}
