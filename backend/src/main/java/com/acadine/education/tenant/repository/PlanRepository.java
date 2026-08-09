package com.acadine.education.tenant.repository;

import com.acadine.education.tenant.entity.Plan;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PlanRepository extends JpaRepository<Plan, Long> {

    List<Plan> findByStatus(String status);
}
