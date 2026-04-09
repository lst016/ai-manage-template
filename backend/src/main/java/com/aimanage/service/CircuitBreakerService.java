package com.aimanage.service;

import com.aimanage.entity.CircuitBreakerState;
import com.aimanage.repository.CircuitBreakerRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.Optional;

@Service
public class CircuitBreakerService {
    
    @Autowired
    private CircuitBreakerRepository circuitBreakerRepository;
    
    public CircuitBreakerState getOrCreate(String serviceName) {
        Optional<CircuitBreakerState> existing = circuitBreakerRepository.findByServiceName(serviceName);
        if (existing.isPresent()) {
            return existing.get();
        }
        CircuitBreakerState state = new CircuitBreakerState();
        state.setServiceName(serviceName);
        state.setState(CircuitBreakerState.STATE_CLOSED);
        state.setFailureCount(0);
        state.setSuccessCount(0);
        state.setLastStateChange(LocalDateTime.now());
        return circuitBreakerRepository.save(state);
    }
    
    public void recordSuccess(String serviceName) {
        CircuitBreakerState state = getOrCreate(serviceName);
        
        if (CircuitBreakerState.STATE_HALF_OPEN.equals(state.getState())) {
            state.setSuccessCount(state.getSuccessCount() + 1);
            if (state.getSuccessCount() >= state.getThresholdSuccess()) {
                state.setState(CircuitBreakerState.STATE_CLOSED);
                state.setFailureCount(0);
                state.setSuccessCount(0);
                state.setLastStateChange(LocalDateTime.now());
            }
        } else if (CircuitBreakerState.STATE_CLOSED.equals(state.getState())) {
            state.setFailureCount(0);
        }
        
        circuitBreakerRepository.save(state);
    }
    
    public void recordFailure(String serviceName) {
        CircuitBreakerState state = getOrCreate(serviceName);
        
        if (CircuitBreakerState.STATE_HALF_OPEN.equals(state.getState())) {
            state.setState(CircuitBreakerState.STATE_OPEN);
            state.setLastFailureTime(LocalDateTime.now());
        } else {
            state.setFailureCount(state.getFailureCount() + 1);
            state.setLastFailureTime(LocalDateTime.now());
            
            if (state.getFailureCount() >= state.getThresholdFailure()) {
                state.setState(CircuitBreakerState.STATE_OPEN);
                state.setLastStateChange(LocalDateTime.now());
            }
        }
        
        circuitBreakerRepository.save(state);
    }
    
    public boolean isOpen(String serviceName) {
        CircuitBreakerState state = getOrCreate(serviceName);
        
        if (CircuitBreakerState.STATE_OPEN.equals(state.getState())) {
            LocalDateTime lastChange = state.getLastStateChange();
            if (lastChange != null) {
                LocalDateTime timeout = lastChange.plusSeconds(state.getTimeoutSeconds());
                if (LocalDateTime.now().isAfter(timeout)) {
                    state.setState(CircuitBreakerState.STATE_HALF_OPEN);
                    state.setSuccessCount(0);
                    circuitBreakerRepository.save(state);
                    return false;
                }
            }
            return true;
        }
        
        return false;
    }
    
    public CircuitBreakerState getState(String serviceName) {
        return getOrCreate(serviceName);
    }
    
    public void reset(String serviceName) {
        CircuitBreakerState state = getOrCreate(serviceName);
        state.setState(CircuitBreakerState.STATE_CLOSED);
        state.setFailureCount(0);
        state.setSuccessCount(0);
        state.setLastStateChange(LocalDateTime.now());
        circuitBreakerRepository.save(state);
    }
}