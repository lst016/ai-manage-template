package com.aimanage.repository;

import com.aimanage.entity.DashboardDatasource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * 数据源Repository
 */
@Repository
public interface DashboardDatasourceRepository extends JpaRepository<DashboardDatasource, Long> {
}
