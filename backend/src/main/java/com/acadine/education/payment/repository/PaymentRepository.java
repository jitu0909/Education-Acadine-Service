package com.acadine.education.payment.repository;

import com.acadine.education.common.repository.TenantAwareRepository;
import com.acadine.education.payment.entity.Payment;

public interface PaymentRepository extends TenantAwareRepository<Payment> {
}
