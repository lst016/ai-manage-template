package com.aimanage.repository;

import com.aimanage.entity.MlTrainingJob;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MlTrainingJobRepository extends JpaRepository<MlTrainingJob, Long> {

    List<MlTrainingJob> findByStatus(MlTrainingJob.JobStatus status);

    Page<MlTrainingJob> findByModelType(MlTrainingJob.ModelType modelType, Pageable pageable);

    Page<MlTrainingJob> findByStatus(MlTrainingJob.JobStatus status, Pageable pageable);
}
