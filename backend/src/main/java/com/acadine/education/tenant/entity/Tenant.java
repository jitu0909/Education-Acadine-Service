package com.acadine.education.tenant.entity;

import com.acadine.education.common.entity.BaseEntity;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "tenants")
@Getter
@Setter
public class Tenant extends BaseEntity {

    @Column(nullable = false)
    private String name;

    @Column(nullable = false, unique = true)
    private String code;

    @Column(name = "logo_url")
    private String logoUrl;

    @Column(name = "primary_color")
    private String primaryColor = "#2563EB";

    private String email;
    private String phone;
    private String address;

    @Column(nullable = false)
    private String status = "ACTIVE";

    @Column(name = "plan_id")
    private Long planId;

    @Column(name = "subscription_status", nullable = false)
    private String subscriptionStatus = "TRIAL";
}
