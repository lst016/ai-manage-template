package com.aimanage.repository;

import com.aimanage.entity.SsoUser;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface SsoUserRepository extends JpaRepository<SsoUser, Long> {
    
    Optional<SsoUser> findByProviderIdAndProviderUserId(Long providerId, String providerUserId);
    
    List<SsoUser> findByLocalUserId(Long localUserId);
    
    List<SsoUser> findByProviderId(Long providerId);
    
    Optional<SsoUser> findByEmail(String email);
    
    @Query("SELECT u FROM SsoUser u WHERE u.localUserId = :localUserId AND u.isActive = true")
    List<SsoUser> findActiveByLocalUserId(@Param("localUserId") Long localUserId);
    
    @Query("SELECT u FROM SsoUser u WHERE u.providerId = :providerId AND u.isActive = true")
    List<SsoUser> findActiveByProviderId(@Param("providerId") Long providerId);
    
    void deleteByProviderId(Long providerId);
}
