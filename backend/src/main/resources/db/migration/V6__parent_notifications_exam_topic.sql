ALTER TABLE tests ADD COLUMN topic VARCHAR(100);

CREATE TABLE parent_student_links (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    parent_user_id  BIGINT NOT NULL REFERENCES users(id),
    student_id      BIGINT NOT NULL,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_parent_links_tenant_student
        FOREIGN KEY (tenant_id, student_id) REFERENCES students (tenant_id, id),
    CONSTRAINT uq_parent_links_tenant_parent_student UNIQUE (tenant_id, parent_user_id, student_id),
    CONSTRAINT uq_parent_links_tenant_id UNIQUE (tenant_id, id)
);

CREATE INDEX idx_parent_links_tenant_parent ON parent_student_links(tenant_id, parent_user_id);

CREATE TABLE notifications (
    id              BIGSERIAL PRIMARY KEY,
    tenant_id       BIGINT NOT NULL REFERENCES tenants(id),
    user_id         BIGINT NOT NULL REFERENCES users(id),
    title           VARCHAR(255) NOT NULL,
    message         TEXT NOT NULL,
    type            VARCHAR(50) NOT NULL,
    channel         VARCHAR(20) NOT NULL DEFAULT 'IN_APP',
    reference_type  VARCHAR(50),
    reference_id    BIGINT,
    read_at         TIMESTAMPTZ,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_notifications_tenant_id UNIQUE (tenant_id, id)
);

CREATE INDEX idx_notifications_tenant_user ON notifications(tenant_id, user_id, created_at DESC);

CREATE TABLE tenant_notification_settings (
    tenant_id           BIGINT PRIMARY KEY REFERENCES tenants(id),
    absent_sms_enabled  BOOLEAN NOT NULL DEFAULT FALSE,
    sms_enabled         BOOLEAN NOT NULL DEFAULT FALSE,
    email_enabled       BOOLEAN NOT NULL DEFAULT FALSE,
    whatsapp_enabled    BOOLEAN NOT NULL DEFAULT FALSE,
    updated_at          TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
