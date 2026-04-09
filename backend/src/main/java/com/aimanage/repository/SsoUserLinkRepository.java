package com.aimanage.repository;

import com.aimanage.entity.SsoUserLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SsoUserLinkRepository extends JpaRepository<SsoUserLink, Long> {
    
    List<SsoUserLink> findByUserIdAndActiveTrue(Long userId);
    
    List<SsoUserLink> findByUserId(Long userId);
    
    Optional<SsoUserLink> findByUserIdAndProviderTypeAndProviderNameAndActiveTrue(
        Long userId, String providerType, String providerName);
    
    Optional<SsoUserLink> findByProviderTypeAndProviderUserIdAndActiveTrue(
        String providerType, String providerUserId);
    
    Optional<SsoUserLink> findByProviderTypeAndProviderUserId(
        String providerType, String providerUserId);
    
    void deleteByUserId(Long userId);
}
