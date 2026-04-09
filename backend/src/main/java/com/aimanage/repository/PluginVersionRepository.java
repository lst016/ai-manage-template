package com.aimanage.repository;

import com.aimanage.entity.PluginVersion;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PluginVersionRepository extends JpaRepository<PluginVersion, Long> {
    
    List<PluginVersion> findByPluginIdOrderByCreatedAtDesc(Long pluginId);
    
    Optional<PluginVersion> findByPluginIdAndIsLatestTrue(Long pluginId);
    
    Optional<PluginVersion> findTopByPluginIdOrderByCreatedAtDesc(Long pluginId);
}
