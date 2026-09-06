-- Enable parent SMS/email alerts by default for all institutes
UPDATE tenant_notification_settings
SET absent_sms_enabled = TRUE,
    sms_enabled = TRUE,
    email_enabled = TRUE,
    result_notifications_enabled = TRUE;

ALTER TABLE tenant_notification_settings
    ALTER COLUMN absent_sms_enabled SET DEFAULT TRUE,
    ALTER COLUMN sms_enabled SET DEFAULT TRUE,
    ALTER COLUMN email_enabled SET DEFAULT TRUE,
    ALTER COLUMN result_notifications_enabled SET DEFAULT TRUE;
