package com.acadine.education.common.config;

import com.acadine.education.common.context.TenantContext;
import com.acadine.education.common.tenant.TenantGuard;
import jakarta.persistence.EntityManager;
import jakarta.persistence.PersistenceContext;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.hibernate.Session;
import org.springframework.stereotype.Component;
import org.springframework.web.servlet.HandlerInterceptor;

/**
 * Enables Hibernate tenant filter on every request so all queries on
 * {@link com.acadine.education.common.entity.BaseTenantEntity} are scoped automatically.
 */
@Component
@RequiredArgsConstructor
public class TenantHibernateInterceptor implements HandlerInterceptor {

    public static final String TENANT_FILTER = "tenantFilter";

    @PersistenceContext
    private EntityManager entityManager;

    private final TenantGuard tenantGuard;

    @Override
    public boolean preHandle(HttpServletRequest request, HttpServletResponse response, Object handler) {
        tenantGuard.bindTenantContextFromResolver();
        Long tenantId = TenantContext.getTenantId();
        if (tenantId != null) {
            Session session = entityManager.unwrap(Session.class);
            session.enableFilter(TENANT_FILTER).setParameter("tenantId", tenantId);
        }
        return true;
    }

    @Override
    public void afterCompletion(HttpServletRequest request, HttpServletResponse response,
                               Object handler, Exception ex) {
        TenantContext.clear();
    }
}
