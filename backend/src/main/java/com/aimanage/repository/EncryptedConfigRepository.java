package com.aimanage.repository;

import com.aimanage.entity.EncryptedConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface EncryptedConfigRepository extends JpaRepository<EncryptedConfig, Long> {
    
    Optional<EncryptedConfig> findByConfigKeyAndIsActiveTrue(String configKey);
    
    Optional<EncryptedConfig> findByConfigKey(String configKey);
}
