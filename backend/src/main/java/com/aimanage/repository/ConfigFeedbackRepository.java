package com.aimanage.repository;

import com.aimanage.entity.ConfigFeedback;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ConfigFeedbackRepository extends JpaRepository<ConfigFeedback, Long> {
    
    List<ConfigFeedback> findByTemplateId(String templateId);
    
    List<ConfigFeedback> findByPageKey(String pageKey);
    
    List<ConfigFeedback> findByUserId(String userId);
    
    // 统计某模板的接受率
    @Query("SELECT f.templateId, " +
           "SUM(CASE WHEN f.feedbackType = 'accept' THEN 1 ELSE 0 END) as acceptCount, " +
           "COUNT(f) as totalCount, " +
           "AVG(f.rating) as avgRating " +
           "FROM ConfigFeedback f " +
           "WHERE f.templateId IS NOT NULL " +
           "GROUP BY f.templateId")
    List<Object[]> statsByTemplate();
    
    // 统计某页面的反馈情况
    @Query("SELECT f.feedbackType, COUNT(f) FROM ConfigFeedback f WHERE f.pageKey = :pageKey GROUP BY f.feedbackType")
    List<Object[]> countByPageKeyGroupByFeedbackType(String pageKey);
}
