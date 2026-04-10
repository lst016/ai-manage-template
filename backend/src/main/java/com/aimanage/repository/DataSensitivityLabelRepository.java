package com.aimanage.repository;

import com.aimanage.entity.DataSensitivityLabel;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DataSensitivityLabelRepository extends JpaRepository<DataSensitivityLabel, Long> {
    List<DataSensitivityLabel> findAllByOrderBySortOrderAsc();
}
