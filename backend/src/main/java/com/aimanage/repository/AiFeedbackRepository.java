package com.aimanage.repository;

import com.aimanage.entity.AiFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface AiFeedbackRepository extends JpaRepository<AiFeedback, Long> {
    
    List<AiFeedback> findByUserIdOrderByCreatedAtDesc(Long userId);
    
    List<AiFeedback> findByTableNameOrderByCreatedAtDesc(String tableName);
    
    @Query("SELECT AVG(f.rating) FROM AiFeedback f WHERE f.rating IS NOT NULL")
    Double findAverageRating();
    
    @Query("SELECT COUNT(f) FROM AiFeedback f WHERE f.rating = :rating")
    Long countByRating(@Param("rating") Integer rating);
    
    @Query("SELECT f.tableName, COUNT(f) FROM AiFeedback f WHERE f.tableName IS NOT NULL GROUP BY f.tableName ORDER BY COUNT(f) DESC")
    List<Object[]> findTableUsageStats();
}
