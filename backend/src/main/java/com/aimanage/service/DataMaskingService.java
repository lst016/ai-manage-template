package com.aimanage.service;

import org.springframework.stereotype.Service;

/**
 * 数据脱敏服务
 * 对敏感字段进行脱敏处理
 */
@Service
public class DataMaskingService {

    /**
     * 对字段值进行脱敏
     * @param tableName 表名
     * @param fieldName 字段名
     * @param value 原始值
     * @return 脱敏后的值
     */
    public Object maskField(String tableName, String fieldName, Object value) {
        if (value == null) {
            return null;
        }

        String str = value.toString();
        String lowerField = fieldName.toLowerCase();

        // 手机号脱敏：138****5678
        if (lowerField.contains("phone") || lowerField.contains("mobile")) {
            return maskPhone(str);
        }

        // 邮箱脱敏：a***@domain.com
        if (lowerField.contains("email")) {
            return maskEmail(str);
        }

        // 身份证脱敏：330***198801011234
        if (lowerField.contains("idcard") || lowerField.contains("card")) {
            return maskIdCard(str);
        }

        // 银行卡脱敏
        if (lowerField.contains("bankcard") || lowerField.contains("bank_card")) {
            return maskBankCard(str);
        }

        // 密码脱敏
        if (lowerField.contains("password") || lowerField.contains("pwd")) {
            return "******";
        }

        // 默认不脱敏
        return value;
    }

    /**
     * 手机号脱敏：138****5678
     */
    private String maskPhone(String str) {
        if (str == null || str.length() < 11) {
            return str;
        }
        return str.substring(0, 3) + "****" + str.substring(7);
    }

    /**
     * 邮箱脱敏：a***@domain.com
     */
    private String maskEmail(String str) {
        if (str == null || !str.contains("@")) {
            return str;
        }
        int atIndex = str.indexOf("@");
        if (atIndex == 0) {
            return str; // 以@开头，无法脱敏
        }
        return str.charAt(0) + "***" + str.substring(atIndex);
    }

    /**
     * 身份证脱敏：330***198801011234
     */
    private String maskIdCard(String str) {
        if (str == null || str.length() < 10) {
            return str;
        }
        return str.substring(0, 3) + "***" + str.substring(str.length() - 4);
    }

    /**
     * 银行卡脱敏：6222***********1234
     */
    private String maskBankCard(String str) {
        if (str == null || str.length() < 8) {
            return str;
        }
        int visibleEnd = 4;
        int maskLength = str.length() - visibleEnd - 4;
        if (maskLength < 4) {
            maskLength = 4;
        }
        StringBuilder masked = new StringBuilder();
        masked.append(str, 0, 4);
        for (int i = 0; i < maskLength; i++) {
            masked.append("*");
        }
        masked.append(str.substring(str.length() - 4));
        return masked.toString();
    }

    /**
     * 判断字段是否需要脱敏
     */
    public boolean isSensitiveField(String fieldName) {
        if (fieldName == null) {
            return false;
        }
        String lower = fieldName.toLowerCase();
        return lower.contains("phone") || lower.contains("mobile")
                || lower.contains("email") || lower.contains("idcard")
                || lower.contains("card") || lower.contains("password")
                || lower.contains("pwd") || lower.contains("secret")
                || lower.contains("bank") || lower.contains("bankcard")
                || lower.contains("bank_card");
    }
}
