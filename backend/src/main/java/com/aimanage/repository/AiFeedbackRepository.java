package com.aimanage.repository;

import com.aimanage.entity.AiFeedback;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

@Repository
public interface AiFeedbackRepository extends JpaRepository<AiFeedback, Long> {
    
    Page<AiFeedback> findByTableName(String tableName, Pageable pageable);
    
    Page<AiFeedback> findByRating(Integer rating, Pageable pageable);
    
    Page<AiFeedback> findByUserId(Long userId, Pageable pageable);
    
    long countByRatingGreaterThanEqual(Integer rating);
    
    long countByRatingLessThanEqual(Integer rating);
    
    long countByRatingBetween(Integer start, Integer end);
    
    @Query("SELECT AVG(f.rating) FROM AiFeedback f WHERE f.rating IS NOT NULL")
    Double findAverageRating();
}
