package com.aimanage.repository;

import com.aimanage.entity.ConfigSnapshot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface ConfigSnapshotRepository extends JpaRepository<ConfigSnapshot, Long> {
    List<ConfigSnapshot> findAllByOrderByCreatedAtDesc();
    Optional<ConfigSnapshot> findById(Long id);
}
