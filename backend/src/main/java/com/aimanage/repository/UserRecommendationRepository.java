package com.aimanage.repository;

import com.aimanage.entity.UserRecommendation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UserRecommendationRepository extends JpaRepository<UserRecommendation, Long> {
    
    List<UserRecommendation> findByUserIdAndClickedFalseOrderByCreatedAtDesc(Long userId);
    
    List<UserRecommendation> findByUserIdOrderByCreatedAtDesc(Long userId);
}
