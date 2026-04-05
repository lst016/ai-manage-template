package com.aimanage.repository;

import com.aimanage.entity.PluginRegistry;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PluginRegistryRepository extends JpaRepository<PluginRegistry, Long> {
    Optional<PluginRegistry> findByCode(String code);
    List<PluginRegistry> findByPluginType(String pluginType);
    List<PluginRegistry> findByEnabled(Boolean enabled);
    List<PluginRegistry> findByPluginTypeAndEnabled(String pluginType, Boolean enabled);
    boolean existsByCode(String code);
}
