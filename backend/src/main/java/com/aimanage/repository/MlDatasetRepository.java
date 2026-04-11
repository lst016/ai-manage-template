package com.aimanage.repository;

import com.aimanage.entity.MlDataset;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MlDatasetRepository extends JpaRepository<MlDataset, Long> {

    Page<MlDataset> findByNameContaining(String name, Pageable pageable);
}
