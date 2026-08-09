package com.acadine.education.tenant;

import com.acadine.education.common.exception.ConflictException;
import com.acadine.education.common.exception.ResourceNotFoundException;
import com.acadine.education.tenant.dto.CreatePlanRequest;
import com.acadine.education.tenant.dto.CreateTenantRequest;
import com.acadine.education.tenant.dto.PlanResponse;
import com.acadine.education.tenant.dto.TenantResponse;
import com.acadine.education.tenant.entity.Plan;
import com.acadine.education.tenant.entity.Tenant;
import com.acadine.education.tenant.repository.PlanRepository;
import com.acadine.education.tenant.repository.TenantRepository;
import com.acadine.education.user.entity.User;
import com.acadine.education.user.entity.UserRole;
import com.acadine.education.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class TenantService {

    private final TenantRepository tenantRepository;
    private final PlanRepository planRepository;
    private final UserRepository userRepository;
    private final org.springframework.security.crypto.password.PasswordEncoder passwordEncoder;

    @Transactional
    public TenantResponse createTenant(CreateTenantRequest request) {
        if (tenantRepository.existsByCode(request.getCode().toUpperCase())) {
            throw new ConflictException("Institute code already exists: " + request.getCode());
        }

        Plan plan = planRepository.findById(request.getPlanId())
            .orElseThrow(() -> new ResourceNotFoundException("Plan", request.getPlanId()));

        Tenant tenant = new Tenant();
        tenant.setName(request.getName());
        tenant.setCode(request.getCode().toUpperCase());
        tenant.setEmail(request.getEmail());
        tenant.setPhone(request.getPhone());
        tenant.setAddress(request.getAddress());
        tenant.setPrimaryColor(request.getPrimaryColor() != null ? request.getPrimaryColor() : "#2563EB");
        tenant.setPlanId(plan.getId());
        tenant.setStatus("ACTIVE");
        tenant.setSubscriptionStatus("TRIAL");
        tenant = tenantRepository.save(tenant);

        if (userRepository.existsByEmailAndTenantId(request.getAdminEmail(), tenant.getId())) {
            throw new ConflictException("Admin email already exists for this institute");
        }

        User admin = new User();
        admin.setTenantId(tenant.getId());
        admin.setEmail(request.getAdminEmail());
        admin.setPasswordHash(passwordEncoder.encode(request.getAdminPassword()));
        admin.setFirstName(request.getAdminFirstName());
        admin.setLastName(request.getAdminLastName());
        admin.setRole(UserRole.INSTITUTE_ADMIN);
        admin.setStatus("ACTIVE");
        userRepository.save(admin);

        return toResponse(tenant, plan.getName(), request.getAdminEmail());
    }

    public List<TenantResponse> listTenants() {
        return tenantRepository.findAll().stream()
            .map(t -> {
                String planName = t.getPlanId() != null
                    ? planRepository.findById(t.getPlanId()).map(Plan::getName).orElse(null)
                    : null;
                return toResponse(t, planName, findAdminEmailDirect(t.getId()));
            })
            .toList();
    }

    private String findAdminEmailDirect(Long tenantId) {
        return userRepository.findAll().stream()
            .filter(u -> tenantId.equals(u.getTenantId()) && u.getRole() == UserRole.INSTITUTE_ADMIN)
            .map(User::getEmail)
            .findFirst()
            .orElse(null);
    }

    @Transactional
    public TenantResponse updateStatus(Long id, String status) {
        Tenant tenant = tenantRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Tenant", id));
        tenant.setStatus(status);
        tenant = tenantRepository.save(tenant);
        String planName = tenant.getPlanId() != null
            ? planRepository.findById(tenant.getPlanId()).map(Plan::getName).orElse(null)
            : null;
        return toResponse(tenant, planName, findAdminEmailDirect(tenant.getId()));
    }

    public List<PlanResponse> listPlans() {
        return planRepository.findByStatus("ACTIVE").stream()
            .map(this::toPlanResponse)
            .toList();
    }

    @Transactional
    public PlanResponse createPlan(CreatePlanRequest request) {
        Plan plan = new Plan();
        plan.setName(request.getName());
        plan.setPrice(request.getPrice() != null ? request.getPrice() : java.math.BigDecimal.ZERO);
        plan.setBillingCycle(request.getBillingCycle());
        plan.setMaxStudents(request.getMaxStudents());
        plan.setMaxTeachers(request.getMaxTeachers());
        plan.setFeatures(request.getFeatures());
        plan.setStatus("ACTIVE");
        return toPlanResponse(planRepository.save(plan));
    }

    private TenantResponse toResponse(Tenant tenant, String planName, String adminEmail) {
        return TenantResponse.builder()
            .id(tenant.getId())
            .name(tenant.getName())
            .code(tenant.getCode())
            .logoUrl(tenant.getLogoUrl())
            .primaryColor(tenant.getPrimaryColor())
            .email(tenant.getEmail())
            .phone(tenant.getPhone())
            .address(tenant.getAddress())
            .status(tenant.getStatus())
            .planId(tenant.getPlanId())
            .planName(planName)
            .subscriptionStatus(tenant.getSubscriptionStatus())
            .createdAt(tenant.getCreatedAt())
            .adminEmail(adminEmail)
            .build();
    }

    private PlanResponse toPlanResponse(Plan plan) {
        return PlanResponse.builder()
            .id(plan.getId())
            .name(plan.getName())
            .price(plan.getPrice())
            .billingCycle(plan.getBillingCycle())
            .maxStudents(plan.getMaxStudents())
            .maxTeachers(plan.getMaxTeachers())
            .features(plan.getFeatures())
            .status(plan.getStatus())
            .build();
    }
}
