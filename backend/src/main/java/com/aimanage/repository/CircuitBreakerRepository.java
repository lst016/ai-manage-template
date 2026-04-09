package com.aimanage.repository;

import com.aimanage.entity.CircuitBreakerState;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.Optional;

@Repository
public interface CircuitBreakerRepository extends JpaRepository<CircuitBreakerState, Long> {
    Optional<CircuitBreakerState> findByServiceName(String serviceName);
}