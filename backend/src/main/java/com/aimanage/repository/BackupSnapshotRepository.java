package com.aimanage.repository;

import com.aimanage.entity.BackupSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BackupSnapshotRepository extends JpaRepository<BackupSnapshot, Long> {
    List<BackupSnapshot> findByStatusOrderByCreatedAtDesc(String status);
    List<BackupSnapshot> findAllByOrderByCreatedAtDesc();
}
