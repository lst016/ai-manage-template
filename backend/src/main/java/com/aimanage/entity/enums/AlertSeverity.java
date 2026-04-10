package com.aimanage.entity.enums;

/**
 * 告警严重程度枚举 - 支持大小写
 */
public enum AlertSeverity {
    P1, P2, P3, P4,
    p1, p2, p3, p4,
    HIGH, MEDIUM, LOW, CRITICAL,
    high, medium, low, critical;
    
    public static AlertSeverity fromString(String value) {
        if (value == null) return null;
        try {
            return valueOf(value.toUpperCase());
        } catch (IllegalArgumentException e) {
            return null;
        }
    }
}
