package com.aimanage.repository;

import com.aimanage.entity.BackupReplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BackupReplicationRepository extends JpaRepository<BackupReplication, Long> {
    List<BackupReplication> findBySnapshotId(Long snapshotId);
    List<BackupReplication> findByReplicationStatus(String status);
}
