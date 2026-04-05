package com.aimanage.aspect;

import java.lang.annotation.*;

/**
 * 审计日志注解
 * 标注在需要记录审计日志的方法上
 */
@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Documented
public @interface Auditable {
    
    /**
     * 操作类型
     * LOGIN/LOGOUT/QUERY/INSERT/UPDATE/DELETE/EXPORT/OTHER
     */
    String operationType() default "OTHER";
    
    /**
     * 操作模块名称
     */
    String module() default "系统";
    
    /**
     * 操作描述
     */
    String description() default "";
}
