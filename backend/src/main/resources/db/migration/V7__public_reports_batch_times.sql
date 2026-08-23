ALTER TABLE batches ADD COLUMN class_start_time VARCHAR(20);
ALTER TABLE batches ADD COLUMN class_end_time VARCHAR(20);

ALTER TABLE results ADD COLUMN public_report_token VARCHAR(64);
ALTER TABLE results ADD COLUMN answer_sheet_url VARCHAR(500);

CREATE UNIQUE INDEX idx_results_public_report_token ON results(public_report_token);

ALTER TABLE tenant_notification_settings ADD COLUMN result_notifications_enabled BOOLEAN DEFAULT TRUE;
