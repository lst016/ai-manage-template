package com.aimanage.security;

import java.util.List;

/**
 * 数据范围枚举
 * SELF(1) - 仅本人数据
 * DEPT(2) - 本部门数据
 * DEPT_AND_CHILD(3) - 本部门及子部门数据
 * ALL(4) - 全部数据（管理员）
 */
public enum DataScopeEnum {
    SELF(1),
    DEPT(2),
    DEPT_AND_CHILD(3),
    ALL(4);

    private final int value;

    DataScopeEnum(int value) {
        this.value = value;
    }

    public int getValue() {
        return value;
    }

    public static DataScopeEnum fromValue(Integer value) {
        if (value == null) {
            return ALL; // 默认全部
        }
        for (DataScopeEnum scope : values()) {
            if (scope.value == value) {
                return scope;
            }
        }
        return ALL;
    }

    /**
     * 比较权限范围是否足够（数值越小范围越严格）
     * return true if this scope is more restrictive than or equal to required
     */
    public boolean isRestrictiveEnough(DataScopeEnum required) {
        return this.value <= required.value;
    }
}
