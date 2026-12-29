package com.acadine.education.user.repository;

import com.acadine.education.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {

    Optional<User> findByEmail(String email);

    Optional<User> findByEmailIgnoreCase(String email);

    Optional<User> findByEmailAndTenantId(String email, Long tenantId);

    Optional<User> findByEmailIgnoreCaseAndTenantId(String email, Long tenantId);

    boolean existsByEmailAndTenantId(String email, Long tenantId);

    boolean existsByEmailIgnoreCaseAndTenantId(String email, Long tenantId);

    List<User> findAllByTenantId(Long tenantId);
}
