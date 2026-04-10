package com.aimanage.entity.enums;

/**
 * 指标类型枚举 - 支持大小写
 */
public enum MetricType {
    // Uppercase
    COUNTER, GAUGE, HISTOGRAM,
    // Lowercase fallback
    counter, gauge, histogram;
    
    public static MetricType fromString(String value) {
        if (value == null) return null;
        try {
            return valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}