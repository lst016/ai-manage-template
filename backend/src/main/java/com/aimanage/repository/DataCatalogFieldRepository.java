package com.aimanage.repository;

import com.aimanage.entity.DataCatalogField;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface DataCatalogFieldRepository extends JpaRepository<DataCatalogField, Long> {
    List<DataCatalogField> findByTableId(Long tableId);
    Optional<DataCatalogField> findByTableIdAndFieldName(Long tableId, String fieldName);
    List<DataCatalogField> findByIsSensitive(Boolean isSensitive);
    List<DataCatalogField> findByBusinessTermsContaining(String termKey);
}
