package com.aimanage.repository;

import com.aimanage.entity.DataCatalogTable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DataCatalogTableRepository extends JpaRepository<DataCatalogTable, Long> {
    Optional<DataCatalogTable> findByCatalogKey(String catalogKey);
    List<DataCatalogTable> findByDatabaseName(String databaseName);
    List<DataCatalogTable> findByOwnerId(Long ownerId);
    List<DataCatalogTable> findByClassification(String classification);
    List<DataCatalogTable> findByIsActive(Boolean isActive);
    List<DataCatalogTable> findByTagsContaining(String tag);
}
