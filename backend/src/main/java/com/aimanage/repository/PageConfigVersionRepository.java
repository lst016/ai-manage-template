package com.aimanage.repository;

import com.aimanage.entity.PageConfigVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PageConfigVersionRepository extends JpaRepository<PageConfigVersion, Long> {
    
    /**
     * 获取指定 pageKey 的所有版本，按版本号降序
     */
    List<PageConfigVersion> findByPageKeyOrderByVersionDesc(String pageKey);
    
    /**
     * 获取指定 pageKey 和 version 的版本
     */
    Optional<PageConfigVersion> findByPageKeyAndVersion(String pageKey, Integer version);
    
    /**
     * 获取指定 pageKey 的最大版本号
     */
    @Query("SELECT COALESCE(MAX(p.version), 0) FROM PageConfigVersion p WHERE p.pageKey = :pageKey")
    Integer findMaxVersionByPageKey(String pageKey);
}
