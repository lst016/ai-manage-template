package com.aimanage.repository;

import com.aimanage.entity.PluginHook;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PluginHookRepository extends JpaRepository<PluginHook, Long> {
    
    List<PluginHook> findByHookTypeAndTableNameAndIsActiveTrue(String hookType, String tableName);
    
    List<PluginHook> findByPluginIdAndIsActiveTrue(Long pluginId);
    
    List<PluginHook> findByIsActiveTrueOrderByPriorityAsc();
}
