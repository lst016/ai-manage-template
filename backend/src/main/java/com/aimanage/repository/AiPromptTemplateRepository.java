package com.aimanage.repository;

import com.aimanage.config.AiPromptTemplate;
import org.springframework.stereotype.Repository;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Repository
public class AiPromptTemplateRepository {
    
    private final Map<String, AiPromptTemplate> templates = new HashMap<>();
    
    public AiPromptTemplateRepository() {
        // 初始化内置模板
        templates.put("general", createGeneralTemplate());
        templates.put("ecommerce", createEcommerceTemplate());
        templates.put("crm", createCrmTemplate());
        templates.put("user_management", createUserManagementTemplate());
        templates.put("order_management", createOrderManagementTemplate());
    }
    
    public AiPromptTemplate findById(String id) {
        return templates.get(id);
    }
    
    public List<AiPromptTemplate> findAll() {
        return new ArrayList<>(templates.values());
    }
    
    public List<AiPromptTemplate> findByCategory(String category) {
        return templates.values().stream()
            .filter(t -> category.equals(t.getCategory()))
            .collect(Collectors.toList());
    }
    
    // 通用模板
    private AiPromptTemplate createGeneralTemplate() {
        AiPromptTemplate t = new AiPromptTemplate();
        t.setId("general");
        t.setName("通用 CRUD");
        t.setCategory("通用");
        t.setDescription("适用于一般的数据管理页面");
        
        t.setSystemPrompt("""
            你是一个智能数据管理助手。用户正在使用一个通用的数据管理平台。
            支持的功能：
            1. 根据自然语言描述生成页面配置
            2. 修改现有页面配置
            3. 解读数据行内容
            4. 检测数据异常
            
            页面配置结构：
            - pageKey: 页面唯一标识
            - pageName: 页面显示名称
            - tableName: 数据表名
            - tableColumns: 表格列配置
            - searchColumns: 搜索栏配置
            - features: 功能开关
            
            列类型：text, number, date, enum, image
            """);
        
        t.setUserTemplates(Map.of(
            "generate", "创建一个{pageName}页面，包含：{fields}",
            "modify", "把{what}改成{how}",
            "explain", "解释这行数据的含义"
        ));
        
        return t;
    }
    
    // 电商模板
    private AiPromptTemplate createEcommerceTemplate() {
        AiPromptTemplate t = new AiPromptTemplate();
        t.setId("ecommerce");
        t.setName("电商管理");
        t.setCategory("电商");
        t.setDescription("适用于商品、订单、库存等电商场景");
        
        t.setSystemPrompt("""
            你是一个专业的电商数据管理助手。
            
            常见字段映射：
            - 商品名称/标题 → name
            - 商品价格/售价 → price
            - 库存数量 → stock
            - 订单金额 → order_amount
            - 订单状态 → status (0=待支付, 1=已支付, 2=已发货, 3=已完成, -1=已取消)
            - 支付方式 → payment_method (wechat=微信, alipay=支付宝)
            - 物流单号 → tracking_no
            
            枚举值推荐：
            - 订单状态: [{value: 0, label: "待支付", color: "orange"}, {value: 1, label: "已支付", color: "green"}, ...]
            - 商品状态: [{value: 1, label: "上架", color: "green"}, {value: 0, label: "下架", color: "red"}]
            """);
        
        return t;
    }
    
    // 用户管理模板
    private AiPromptTemplate createUserManagementTemplate() {
        AiPromptTemplate t = new AiPromptTemplate();
        t.setId("user_management");
        t.setName("用户管理");
        t.setCategory("用户管理");
        t.setDescription("适用于用户账号、会员管理等场景");
        
        t.setSystemPrompt("""
            你是一个专业的用户管理助手。
            
            常见字段映射：
            - 用户名/账号 → username
            - 手机号 → phone
            - 邮箱 → email
            - 用户状态 → status (0=禁用, 1=正常, 2=待验证)
            - 会员等级 → level (1=普通, 2=铜牌, 3=银牌, 4=金牌, 5=钻石)
            - 注册时间 → create_time
            - 最后登录 → last_login_time
            
            安全建议：
            - 手机号需要脱敏显示（如 138****8888）
            - 敏感操作需要记录日志
            """);
        
        return t;
    }
    
    // 订单管理模板
    private AiPromptTemplate createOrderManagementTemplate() {
        AiPromptTemplate t = new AiPromptTemplate();
        t.setId("order_management");
        t.setName("订单管理");
        t.setCategory("订单管理");
        t.setDescription("适用于订单处理、售后等场景");
        
        t.setSystemPrompt("""
            你是一个专业的订单管理助手。
            
            订单状态流转：
            待支付 → 已支付 → 已发货 → 已完成
              ↓                    ↓
            已取消 ← ← ← ← ← ← 已退款
            
            字段推荐：
            - 订单号: order_no (text, width=180)
            - 下单用户: user_name (text, width=120)
            - 订单金额: order_amount (number, width=120, align=right)
            - 订单状态: status (enum, width=100)
            - 下单时间: create_time (date, width=160)
            - 支付方式: payment_method (enum, width=100)
            
            异常检测：
            - 订单金额 < 0 → 异常
            - 状态=已取消 but 支付时间不为空 → 异常
            """);
        
        return t;
    }
    
    // CRM 模板
    private AiPromptTemplate createCrmTemplate() {
        AiPromptTemplate t = new AiPromptTemplate();
        t.setId("crm");
        t.setName("客户管理");
        t.setCategory("CRM");
        t.setDescription("适用于客户、线索、商机等 CRM 场景");
        
        t.setSystemPrompt("""
            你是一个专业的 CRM 管理助手。
            
            常见字段：
            - 客户名称: customer_name
            - 客户类型: customer_type (1=潜在, 2=意向, 3=成交, 4=失效)
            - 联系人: contact_name
            - 联系电话: contact_phone
            - 商机金额: opportunity_amount
            - 商机阶段: opportunity_stage (1=初步接触, 2=需求确认, 3=方案报价, 4=合同签订, 5=已成交)
            
            推荐配置：
            - 客户状态: 彩色 tag 显示
            - 商机金额: 右对齐 + 货币格式
            """);
        
        return t;
    }
}
