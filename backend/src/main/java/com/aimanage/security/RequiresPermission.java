package com.aimanage.security;

import java.lang.annotation.*;

/**
 * 方法级权限注解
 * 用于标注需要特定表权限才能访问的方法
 */
@Target({ElementType.METHOD})
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface RequiresPermission {

    /**
     * 表名
     */
    String table();

    /**
     * 所需权限级别 READ/WRITE/DELETE/ADMIN
     */
    String permission() default "READ";
}
