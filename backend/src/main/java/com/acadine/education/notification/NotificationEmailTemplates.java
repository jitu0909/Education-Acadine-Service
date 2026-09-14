package com.acadine.education.notification;

import java.util.Objects;

/** Branded HTML email bodies sent from the EDVEXA backend (SMTP / Resend). */
public final class NotificationEmailTemplates {

    private static final String BRAND_NAME = "EDVEXA";
    private static final String BRAND_TAGLINE = "Your institute operating system";
    private static final String BRAND_PRIMARY = "#0369A1";
    private static final String BRAND_PRIMARY_DARK = "#0C4A6E";
    private static final String BRAND_ACCENT = "#06B6D4";
    private static final String BRAND_BG = "#F0F9FF";
    private static final String TEXT_MUTED = "#64748B";
    private static final String TEXT_BODY = "#0F172A";

    private NotificationEmailTemplates() {}

    public static String absentHtml(
            String studentName, String instituteName, String batchTime, String dateLabel) {
        return absentHtml(studentName, instituteName, batchTime, dateLabel, null);
    }

    public static String absentHtml(
            String studentName,
            String instituteName,
            String batchTime,
            String dateLabel,
            String subjectName) {
        String subjectLine = subjectName != null && !subjectName.isBlank()
            ? "Subject: <strong>" + escape(subjectName) + "</strong><br/>"
            : "";
        String body = """
            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:%s;">
              Dear Parent / Guardian,
            </p>
            <table role="presentation" width="100%%" cellspacing="0" cellpadding="0"
              style="margin:0 0 20px;background:#FEF2F2;border:1px solid #FECACA;border-radius:10px;">
              <tr>
                <td style="padding:16px 18px;">
                  <div style="font-size:11px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#B91C1C;">
                    Attendance Alert
                  </div>
                  <p style="margin:8px 0 0;font-size:15px;line-height:1.65;color:%s;">
                    <strong>%s</strong> was marked
                    <span style="color:#DC2626;font-weight:700;">ABSENT</span>
                    on <strong>%s</strong>.
                  </p>
                </td>
              </tr>
            </table>
            %s
            <table role="presentation" width="100%%" cellspacing="0" cellpadding="0"
              style="margin:0 0 20px;background:#F8FAFC;border:1px solid #E2E8F0;border-radius:10px;">
              <tr>
                <td style="padding:14px 18px;font-size:14px;line-height:1.7;color:%s;">
                  <strong>Batch timing:</strong> %s<br/>
                  <strong>Institute:</strong> %s
                </td>
              </tr>
            </table>
            <p style="margin:0;font-size:14px;line-height:1.6;color:%s;">
              If this attendance record looks incorrect, please contact the institute office.
            </p>
            """
            .formatted(
                TEXT_BODY,
                TEXT_BODY,
                escape(studentName),
                escape(dateLabel),
                subjectLine,
                TEXT_BODY,
                escape(batchTime),
                escape(instituteName),
                TEXT_MUTED);

        return wrap(
            "Attendance Update",
            "Student absence notification from " + instituteName,
            body,
            instituteName,
            null,
            null);
    }

    public static String absentText(
            String studentName, String instituteName, String batchTime, String dateLabel) {
        return absentText(studentName, instituteName, batchTime, dateLabel, null);
    }

    public static String absentText(
            String studentName,
            String instituteName,
            String batchTime,
            String dateLabel,
            String subjectName) {
        String subjectLine = subjectName != null && !subjectName.isBlank()
            ? "Subject: " + subjectName + "\n"
            : "";
        return """
            EDVEXA — Attendance Update
            %s

            Dear Parent / Guardian,

            %s was marked ABSENT on %s.
            %sBatch timing: %s

            Institute: %s

            If this looks incorrect, please contact the institute office.

            —
            %s
            Powered by EDVEXA
            """
            .formatted(
                instituteName,
                studentName,
                dateLabel,
                subjectLine,
                batchTime,
                instituteName,
                instituteName);
    }

    public static String examResultHtml(
            String studentFirstName,
            String testLabel,
            String scoreLine,
            String reportUrl,
            String instituteName) {
        String body = """
            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:%s;">
              Dear Parent / Guardian,
            </p>
            <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:%s;">
              A new test result for <strong>%s</strong> is now available on EDVEXA.
            </p>
            <table role="presentation" width="100%%" cellspacing="0" cellpadding="0"
              style="margin:0 0 22px;background:linear-gradient(135deg,#EFF6FF 0%%,#ECFEFF 100%%);
              border:1px solid #BAE6FD;border-radius:12px;">
              <tr>
                <td style="padding:20px 22px;text-align:center;">
                  <div style="font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:%s;">
                    %s
                  </div>
                  <div style="margin-top:10px;font-size:32px;font-weight:800;color:%s;line-height:1.1;">
                    %s
                  </div>
                  <div style="margin-top:6px;font-size:14px;color:%s;">Score</div>
                </td>
              </tr>
            </table>
            %s
            <p style="margin:0 0 8px;font-size:14px;line-height:1.6;color:%s;">
              Open the secure report link below for topic-wise performance and remarks.
            </p>
            """
            .formatted(
                TEXT_BODY,
                TEXT_BODY,
                escape(studentFirstName),
                BRAND_PRIMARY,
                escape(testLabel),
                BRAND_PRIMARY_DARK,
                escape(scoreLine),
                TEXT_MUTED,
                button("View detailed report", reportUrl),
                TEXT_MUTED);

        return wrap(
            "Test Result Published",
            testLabel + " — result available for " + studentFirstName,
            body,
            instituteName,
            reportUrl,
            "View report: " + reportUrl);
    }

    public static String examResultText(
            String studentFirstName,
            String testLabel,
            String scoreLine,
            String reportUrl,
            String instituteName) {
        return """
            EDVEXA — Test Result Published
            %s

            Dear Parent / Guardian,

            A new result for %s is available.

            Test: %s
            Score: %s

            View report: %s

            —
            %s
            Powered by EDVEXA
            """
            .formatted(
                instituteName,
                studentFirstName,
                testLabel,
                scoreLine,
                reportUrl,
                instituteName);
    }

    public static String passwordResetHtml(String userEmail, String resetLink) {
        String body = """
            <p style="margin:0 0 16px;font-size:16px;line-height:1.6;color:%s;">
              Hello,
            </p>
            <p style="margin:0 0 18px;font-size:15px;line-height:1.65;color:%s;">
              We received a request to reset the password for your EDVEXA account
              (<strong>%s</strong>).
            </p>
            %s
            <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:%s;">
              This link expires in <strong>1 hour</strong>. If you did not request a reset, you can safely ignore this email.
            </p>
            """
            .formatted(
                TEXT_BODY,
                TEXT_BODY,
                escape(userEmail),
                button("Reset password", resetLink),
                TEXT_MUTED);

        return wrap(
            "Password Reset",
            "Secure password reset for your EDVEXA account",
            body,
            BRAND_NAME,
            resetLink,
            "Reset link: " + resetLink);
    }

    public static String passwordResetText(String userEmail, String resetLink) {
        return """
            EDVEXA — Password Reset

            Hello,

            We received a request to reset the password for your EDVEXA account (%s).

            Reset your password (valid for 1 hour):
            %s

            If you did not request this, you can ignore this email.

            — EDVEXA
            """
            .formatted(userEmail, resetLink);
    }

    private static String button(String label, String url) {
        return """
            <table role="presentation" cellspacing="0" cellpadding="0" style="margin:0 0 18px;">
              <tr>
                <td style="border-radius:10px;background:%s;">
                  <a href="%s" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:700;
                  color:#FFFFFF;text-decoration:none;border-radius:10px;">%s</a>
                </td>
              </tr>
            </table>
            <p style="margin:0 0 16px;font-size:12px;line-height:1.5;color:%s;word-break:break-all;">
              Or copy this link: <a href="%s" style="color:%s;">%s</a>
            </p>
            """
            .formatted(
                BRAND_PRIMARY,
                escape(url),
                escape(label),
                TEXT_MUTED,
                escape(url),
                BRAND_PRIMARY,
                escape(url));
    }

    private static String wrap(
            String heading,
            String preheader,
            String bodyHtml,
            String instituteName,
            String fallbackLink,
            String fallbackLinkLabel) {
        String linkBlock = fallbackLink != null && !fallbackLink.isBlank()
            ? """
              <p style="margin:16px 0 0;font-size:12px;line-height:1.5;color:%s;word-break:break-all;">
                %s<br/><a href="%s" style="color:%s;">%s</a>
              </p>
              """
                .formatted(
                    TEXT_MUTED,
                    escape(fallbackLinkLabel != null ? fallbackLinkLabel : "Link"),
                    escape(fallbackLink),
                    BRAND_PRIMARY,
                    escape(fallbackLink))
            : "";

        return """
            <!DOCTYPE html>
            <html lang="en">
            <head>
              <meta charset="UTF-8"/>
              <meta name="viewport" content="width=device-width, initial-scale=1.0"/>
              <title>%s</title>
            </head>
            <body style="margin:0;padding:0;background:%s;font-family:Segoe UI,Arial,sans-serif;color:%s;">
              <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">
                %s
              </div>
              <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="background:%s;padding:28px 12px;">
                <tr>
                  <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0"
                      style="max-width:600px;width:100%%;background:#FFFFFF;border-radius:16px;overflow:hidden;
                      border:1px solid #E2E8F0;box-shadow:0 10px 30px rgba(12,74,110,0.08);">
                      <tr>
                        <td style="padding:24px 28px;background:linear-gradient(135deg,%s 0%%,%s 55%%,%s 100%%);">
                          <div style="font-size:11px;font-weight:700;letter-spacing:2.5px;text-transform:uppercase;color:rgba(255,255,255,0.88);">
                            %s
                          </div>
                          <div style="margin-top:8px;font-size:24px;font-weight:800;color:#FFFFFF;line-height:1.25;">
                            %s
                          </div>
                          <div style="margin-top:6px;font-size:14px;color:rgba(255,255,255,0.92);">
                            %s
                          </div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:28px;">%s%s</td>
                      </tr>
                      <tr>
                        <td style="padding:18px 28px 24px;background:#F8FAFC;border-top:1px solid #E2E8F0;">
                          <p style="margin:0 0 6px;font-size:12px;line-height:1.6;color:%s;">
                            Sent via <strong style="color:%s;">%s</strong> on behalf of <strong>%s</strong>.
                          </p>
                          <p style="margin:0;font-size:11px;line-height:1.6;color:#94A3B8;">
                            %s · %s<br/>
                            For questions about this message, please contact <strong>%s</strong> directly.
                          </p>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
            """
            .formatted(
                escape(heading),
                BRAND_BG,
                TEXT_BODY,
                escape(preheader),
                BRAND_BG,
                BRAND_PRIMARY_DARK,
                BRAND_PRIMARY,
                BRAND_ACCENT,
                BRAND_NAME,
                escape(heading),
                escape(instituteName),
                bodyHtml,
                linkBlock,
                TEXT_MUTED,
                BRAND_PRIMARY,
                BRAND_NAME,
                escape(instituteName),
                BRAND_NAME,
                BRAND_TAGLINE,
                escape(instituteName));
    }

    private static String escape(String value) {
        if (value == null) {
            return "";
        }
        return Objects.requireNonNull(value)
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace("\"", "&quot;");
    }
}
