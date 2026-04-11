package com.aimanage.repository;

import com.aimanage.entity.MlModel;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MlModelRepository extends JpaRepository<MlModel, Long> {

    List<MlModel> findByJobId(Long jobId);

    List<MlModel> findByStatus(MlModel.ModelStatus status);

    List<MlModel> findByModelType(String modelType);

    Page<MlModel> findByJobId(Long jobId, Pageable pageable);

    Page<MlModel> findByModelType(String modelType, Pageable pageable);
}
