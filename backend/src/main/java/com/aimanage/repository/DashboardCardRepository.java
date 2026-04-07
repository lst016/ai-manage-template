package com.aimanage.repository;

import com.aimanage.entity.DashboardCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DashboardCardRepository extends JpaRepository<DashboardCard, Long> {

    List<DashboardCard> findByDashboard_Id(Long dashboardId);

    List<DashboardCard> findByDashboard_IdAndDeletedFalse(Long dashboardId);

    void deleteByDashboard_Id(Long dashboardId);
}
