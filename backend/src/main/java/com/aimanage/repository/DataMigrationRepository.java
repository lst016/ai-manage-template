package com.aimanage.repository;

import com.aimanage.entity.DataMigration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DataMigrationRepository extends JpaRepository<DataMigration, Long> {
    List<DataMigration> findAllByOrderByCreatedAtDesc();
    List<DataMigration> findByStatus(String status);
}
