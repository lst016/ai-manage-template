package com.aimanage.repository;

import com.aimanage.entity.BillingPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface BillingPaymentRepository extends JpaRepository<BillingPayment, Long> {
    List<BillingPayment> findByTenantId(Long tenantId);
    Optional<BillingPayment> findByTransactionId(String transactionId);
    List<BillingPayment> findByInvoiceId(Long invoiceId);
}
