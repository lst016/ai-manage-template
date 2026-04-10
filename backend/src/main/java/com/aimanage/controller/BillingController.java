package com.aimanage.controller;

import com.aimanage.entity.BillingInvoice;
import com.aimanage.entity.BillingPayment;
import com.aimanage.entity.BillingPlan;
import com.aimanage.entity.enums.InvoiceStatus;
import com.aimanage.entity.enums.PaymentMethod;
import com.aimanage.service.BillingService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/billing")
public class BillingController {
    
    @Autowired
    private BillingService billingService;
    
    // ==================== Plan Endpoints ====================
    
    @GetMapping("/plan/list")
    public ResponseEntity<List<BillingPlan>> listPlans() {
        return ResponseEntity.ok(billingService.getPlans());
    }
    
    @PostMapping("/plan/create")
    public ResponseEntity<BillingPlan> createPlan(@RequestBody BillingPlan plan) {
        BillingPlan created = billingService.createPlan(plan);
        return ResponseEntity.ok(created);
    }
    
    @PutMapping("/plan/{id}")
    public ResponseEntity<BillingPlan> updatePlan(@PathVariable Long id, @RequestBody BillingPlan plan) {
        return billingService.updatePlan(id, plan)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @DeleteMapping("/plan/{id}")
    public ResponseEntity<Void> deletePlan(@PathVariable Long id) {
        if (billingService.deletePlan(id)) {
            return ResponseEntity.ok().build();
        }
        return ResponseEntity.notFound().build();
    }
    
    // ==================== Invoice Endpoints ====================
    
    @GetMapping("/invoice/list")
    public ResponseEntity<List<BillingInvoice>> listInvoices(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) InvoiceStatus status) {
        
        if (tenantId != null) {
            return ResponseEntity.ok(billingService.getInvoicesByTenant(tenantId));
        }
        if (status != null) {
            return ResponseEntity.ok(billingService.getInvoicesByStatus(status));
        }
        return ResponseEntity.ok(billingService.getInvoices());
    }
    
    @GetMapping("/invoice/{id}")
    public ResponseEntity<BillingInvoice> getInvoice(@PathVariable Long id) {
        return billingService.getInvoiceById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    @PostMapping("/invoice/create")
    public ResponseEntity<BillingInvoice> createInvoice(@RequestBody BillingInvoice invoice) {
        BillingInvoice created = billingService.createInvoice(invoice);
        return ResponseEntity.ok(created);
    }
    
    @PutMapping("/invoice/{id}/pay")
    public ResponseEntity<BillingInvoice> payInvoice(
            @PathVariable Long id,
            @RequestBody Map<String, String> paymentInfo) {
        
        PaymentMethod method = PaymentMethod.valueOf(paymentInfo.getOrDefault("paymentMethod", "CARD"));
        String reference = paymentInfo.getOrDefault("paymentReference", "");
        
        return billingService.payInvoice(id, method, reference)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }
    
    // ==================== Payment Endpoints ====================
    
    @GetMapping("/payment/list")
    public ResponseEntity<List<BillingPayment>> listPayments(
            @RequestParam(required = false) Long tenantId,
            @RequestParam(required = false) Long invoiceId) {
        
        if (tenantId != null) {
            return ResponseEntity.ok(billingService.getPaymentsByTenant(tenantId));
        }
        if (invoiceId != null) {
            return ResponseEntity.ok(billingService.getPaymentsByInvoice(invoiceId));
        }
        return ResponseEntity.ok(billingService.getPayments());
    }
    
    @PostMapping("/payment/record")
    public ResponseEntity<BillingPayment> recordPayment(@RequestBody BillingPayment payment) {
        BillingPayment recorded = billingService.recordPayment(payment);
        return ResponseEntity.ok(recorded);
    }
    
    // ==================== Usage Endpoint ====================
    
    @GetMapping("/usage")
    public ResponseEntity<Map<String, Object>> getUsage(@RequestParam Long tenantId) {
        return ResponseEntity.ok(billingService.calculateUsage(tenantId));
    }
}
