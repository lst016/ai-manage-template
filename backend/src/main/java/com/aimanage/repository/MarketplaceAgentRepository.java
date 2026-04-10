package com.aimanage.repository;

import com.aimanage.entity.MarketplaceAgent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

public interface MarketplaceAgentRepository extends JpaRepository<MarketplaceAgent, Long> {
    List<MarketplaceAgent> findByStatus(String status);
    List<MarketplaceAgent> findByCategory(String category);
    List<MarketplaceAgent> findByStatusAndCategory(String status, String category);
    
    @Query("SELECT m FROM MarketplaceAgent m WHERE m.status = 'PUBLISHED' ORDER BY m.installCount DESC")
    List<MarketplaceAgent> findPopular();
    
    @Query("SELECT m FROM MarketplaceAgent m WHERE m.status = :status ORDER BY m.installCount DESC")
    List<MarketplaceAgent> findTop10ByStatusOrderByInstallCountDesc(@Param("status") String status);
}