package com.aimanage.repository;

import com.aimanage.entity.MlTrainingJob;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

/**
 * 机器学习训练任务Repository
 */
@Repository
public interface MlTrainingJobRepository extends JpaRepository<MlTrainingJob, Long> {

    /**
     * 根据任务状态查询训练任务列表
     * @param status 任务状态
     * @return 符合条件的训练任务列表
     */
    List<MlTrainingJob> findByStatus(MlTrainingJob.TrainingStatus status);

    /**
     * 查询所有任务并按创建时间降序排列
     * @return 按创建时间降序的任务列表
     */
    List<MlTrainingJob> findAllByOrderByCreatedAtDesc();

    /**
     * 根据状态查询并按创建时间降序排列
     * @param status 任务状态
     * @return 按创建时间降序的任务列表
     */
    List<MlTrainingJob> findByStatusOrderByCreatedAtDesc(MlTrainingJob.TrainingStatus status);

    /**
     * 根据多个状态查询训练任务列表
     * @param statuses 任务状态列表
     * @return 符合条件的训练任务列表
     */
    List<MlTrainingJob> findByStatusIn(List<String> statuses);

    /**
     * 根据模型类型查询并按创建时间降序排列
     * @param modelType 模型类型
     * @return 按创建时间降序的任务列表
     */
    List<MlTrainingJob> findByModelTypeOrderByCreatedAtDesc(String modelType);
}
