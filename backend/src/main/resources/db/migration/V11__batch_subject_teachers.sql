-- Per-subject teacher assignments within a batch

CREATE TABLE batch_subject_teachers (
    id          BIGSERIAL PRIMARY KEY,
    tenant_id   BIGINT NOT NULL REFERENCES tenants(id),
    batch_id    BIGINT NOT NULL,
    subject_id  BIGINT NOT NULL,
    teacher_id  BIGINT,
    status      VARCHAR(20) NOT NULL DEFAULT 'ACTIVE',
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_bst_tenant_batch
        FOREIGN KEY (tenant_id, batch_id) REFERENCES batches (tenant_id, id),
    CONSTRAINT fk_bst_tenant_subject
        FOREIGN KEY (tenant_id, subject_id) REFERENCES subjects (tenant_id, id),
    CONSTRAINT fk_bst_tenant_teacher
        FOREIGN KEY (tenant_id, teacher_id) REFERENCES teachers (tenant_id, id),
    CONSTRAINT uq_bst_tenant_id UNIQUE (tenant_id, id),
    CONSTRAINT uq_bst_tenant_batch_subject UNIQUE (tenant_id, batch_id, subject_id)
);

CREATE INDEX idx_bst_tenant_batch ON batch_subject_teachers(tenant_id, batch_id);
CREATE INDEX idx_bst_tenant_teacher ON batch_subject_teachers(tenant_id, teacher_id);
