package com.acadine.education.notification;

import java.util.Objects;

/** HTML email bodies sent directly from EDVEXA backend via SMTP (no Resend API). */
public final class NotificationEmailTemplates {

    private NotificationEmailTemplates() {}

    public static String absentHtml(
            String studentName, String instituteName, String batchTime, String dateLabel) {
        return wrap(
            "Attendance alert",
            """
            <p style="margin:0 0 12px;font-size:16px;">Dear Parent,</p>
            <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">
              <strong>%s</strong> was marked <span style="color:#dc2626;font-weight:700;">ABSENT</span>
              on <strong>%s</strong> for the batch starting at <strong>%s</strong>.
            </p>
            <p style="margin:0;font-size:14px;color:#64748b;">
              If you have any questions, please contact %s.
            </p>
            """
                .formatted(escape(studentName), escape(dateLabel), escape(batchTime), escape(instituteName)),
            instituteName);
    }

    public static String absentText(
            String studentName, String instituteName, String batchTime, String dateLabel) {
        return """
            Dear Parent,

            %s was marked ABSENT on %s for the batch starting at %s.

            Thank you,
            %s
            """
            .formatted(studentName, dateLabel, batchTime, instituteName);
    }

    public static String examResultHtml(
            String studentFirstName,
            String testLabel,
            String scoreLine,
            String reportUrl,
            String instituteName) {
        return wrap(
            "Test result published",
            """
            <p style="margin:0 0 12px;font-size:16px;">Hi <strong>%s</strong>,</p>
            <p style="margin:0 0 12px;font-size:15px;line-height:1.6;">
              Your result for <strong>%s</strong> is now available.
            </p>
            <p style="margin:0 0 16px;font-size:18px;font-weight:700;color:#2563eb;">
              Score: %s
            </p>
            <p style="margin:0 0 16px;">
              <a href="%s" style="display:inline-block;background:#2563eb;color:#fff;text-decoration:none;
              padding:12px 20px;border-radius:8px;font-weight:600;">View detailed report</a>
            </p>
            <p style="margin:0;font-size:13px;color:#64748b;word-break:break-all;">%s</p>
            """
                .formatted(
                    escape(studentFirstName),
                    escape(testLabel),
                    escape(scoreLine),
                    escape(reportUrl),
                    escape(reportUrl)),
            instituteName);
    }

    public static String examResultText(
            String studentFirstName,
            String testLabel,
            String scoreLine,
            String reportUrl,
            String instituteName) {
        return """
            Hi %s,

            Your result for %s is out!
            Score: %s

            View report: %s

            Thank you,
            %s
            """
            .formatted(studentFirstName, testLabel, scoreLine, reportUrl, instituteName);
    }

    private static String wrap(String heading, String bodyHtml, String instituteName) {
        return """
            <!DOCTYPE html>
            <html>
            <body style="margin:0;padding:0;background:#f1f5f9;font-family:Arial,sans-serif;">
              <table role="presentation" width="100%%" cellspacing="0" cellpadding="0" style="background:#f1f5f9;padding:24px 0;">
                <tr>
                  <td align="center">
                    <table role="presentation" width="600" cellspacing="0" cellpadding="0"
                      style="max-width:600px;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0;">
                      <tr>
                        <td style="background:#1e3a8a;padding:20px 24px;color:#ffffff;">
                          <div style="font-size:12px;letter-spacing:2px;text-transform:uppercase;opacity:0.85;">EDVEXA</div>
                          <div style="font-size:20px;font-weight:700;margin-top:4px;">%s</div>
                          <div style="font-size:13px;margin-top:4px;opacity:0.9;">%s</div>
                        </td>
                      </tr>
                      <tr>
                        <td style="padding:24px;color:#0f172a;">%s</td>
                      </tr>
                    </table>
                  </td>
                </tr>
              </table>
            </body>
            </html>
            """
            .formatted(escape(heading), escape(instituteName), bodyHtml);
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
