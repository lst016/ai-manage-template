package com.aimanage.service;

import com.aimanage.dto.AuditLogDTO;
import com.aimanage.entity.SysAuditLog;
import com.aimanage.repository.SysAuditLogRepository;
import jakarta.persistence.criteria.Predicate;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class AuditLogService {
    
    @Autowired
    private SysAuditLogRepository auditLogRepository;
    
    /**
     * 分页查询审计日志
     */
    public Page<SysAuditLog> listAuditLogs(AuditLogDTO query, PageRequest pageRequest) {
        Specification<SysAuditLog> spec = buildSpec(query);
        return auditLogRepository.findAll(spec, pageRequest);
    }

    /**
     * 分页查询审计日志（使用默认分页）
     */
    public Page<SysAuditLog> listAuditLogs(AuditLogDTO query) {
        Specification<SysAuditLog> spec = buildSpec(query);
        int page = query.getPage() != null ? query.getPage() : 0;
        int size = query.getPageSize() != null ? query.getPageSize() : 20;
        return auditLogRepository.findAll(spec, PageRequest.of(page, size, Sort.by(Sort.Direction.DESC, "createTime")));
    }

    private Specification<SysAuditLog> buildSpec(AuditLogDTO query) {
        return (root, cq, cb) -> {
            List<Predicate> predicates = new ArrayList<>();

            if (query.getTenantId() != null) {
                predicates.add(cb.equal(root.get("tenantId"), query.getTenantId()));
            }

            if (query.getUserId() != null) {
                predicates.add(cb.equal(root.get("userId"), query.getUserId()));
            }

            if (StringUtils.hasText(query.getUsername())) {
                predicates.add(cb.like(root.get("username"), "%" + query.getUsername() + "%"));
            }

            if (StringUtils.hasText(query.getOperationType())) {
                predicates.add(cb.equal(root.get("operationType"), query.getOperationType()));
            }

            if (query.getOperationTypes() != null && !query.getOperationTypes().isEmpty()) {
                predicates.add(root.get("operationType").in(query.getOperationTypes()));
            }

            if (StringUtils.hasText(query.getOperationModule())) {
                predicates.add(cb.equal(root.get("operationModule"), query.getOperationModule()));
            }

            // 支持 startDate/endDate（导出用）
            if (query.getStartDate() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createTime"), query.getStartDate()));
            }

            if (query.getEndDate() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createTime"), query.getEndDate()));
            }

            // 兼容旧字段
            if (query.getStartTime() != null) {
                predicates.add(cb.greaterThanOrEqualTo(root.get("createTime"), query.getStartTime()));
            }

            if (query.getEndTime() != null) {
                predicates.add(cb.lessThanOrEqualTo(root.get("createTime"), query.getEndTime()));
            }

            if (StringUtils.hasText(query.getKeyword())) {
                Predicate p1 = cb.like(root.get("operationDesc"), "%" + query.getKeyword() + "%");
                Predicate p2 = cb.like(root.get("username"), "%" + query.getKeyword() + "%");
                Predicate p3 = cb.like(root.get("requestUrl"), "%" + query.getKeyword() + "%");
                predicates.add(cb.or(p1, p2, p3));
            }

            if (query.getStatus() != null) {
                predicates.add(cb.equal(root.get("status"), query.getStatus()));
            }

            cq.orderBy(cb.desc(root.get("createTime")));
            return cb.and(predicates.toArray(new Predicate[0]));
        };
    }
    
    /**
     * 获取操作类型统计
     */
    public List<AuditTypeStat> getTypeStats(Long tenantId) {
        // 简化实现，实际应该用 @Query 聚合
        return List.of();
    }
    
    public record AuditTypeStat(String operationType, long count) {}

    /**
     * 根据ID获取审计日志详情
     */
    public SysAuditLog getById(Long id) {
        return auditLogRepository.findById(id).orElse(null);
    }
}
