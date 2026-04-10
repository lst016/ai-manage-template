package com.aimanage.repository;

import com.aimanage.entity.UserSession;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface UserSessionRepository extends JpaRepository<UserSession, Long> {
    Optional<UserSession> findBySessionKey(String sessionKey);
    List<UserSession> findByUserIdAndIsActiveTrue(Long userId);
    Page<UserSession> findByUserIdOrderByLoginAtDesc(Long userId, Pageable pageable);
    Page<UserSession> findByIsActiveTrueOrderByLastActiveAtDesc(Pageable pageable);
    List<UserSession> findByIsActiveFalse();
    long countByIsActiveTrue();
}
