package com.aimanage.repository;

import com.aimanage.entity.SysBatchOperation;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SysBatchOperationRepository extends JpaRepository<SysBatchOperation, Long> {

    /**
     * 按创建时间降序查询所有记录（分页）
     */
    @Query("SELECT o FROM SysBatchOperation o ORDER BY o.createdAt DESC")
    List<SysBatchOperation> findAllByOrderByCreatedAtDesc(@Param("offset") int offset, @Param("limit") int limit);

    /**
     * 查询某操作人的操作记录
     */
    List<SysBatchOperation> findByOperatorIdOrderByCreatedAtDesc(Long operatorId);

    /**
     * 查询某表的操作记录
     */
    List<SysBatchOperation> findByTableNameOrderByCreatedAtDesc(String tableName);

    /**
     * 查询某状态的操作记录
     */
    List<SysBatchOperation> findByStatusOrderByCreatedAtDesc(String status);
}
