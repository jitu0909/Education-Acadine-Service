# Email setup (SMTP / Resend)

Parent alerts (absent + test results) and password-reset emails are sent from the backend when email is configured.

## Gmail SMTP (recommended for EDVEXA)

Set these environment variables on **Render** (`edvexa-api` → Environment). Do **not** commit passwords to git.

```env
EMAIL_PROVIDER=smtp
EMAIL_FROM=your@gmail.com
EMAIL_FROM_NAME=Edvexa
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your@gmail.com
SMTP_PASSWORD=your-16-char-app-password
PUBLIC_BASE_URL=https://edvexa.vercel.app
```

Gmail app passwords are shown with spaces — enter them **without spaces** in Render.

**Important (Gmail sender name):** Gmail also uses your Google Account profile name in the inbox.
Open [Google Account → Personal info](https://myaccount.google.com/personal-info) and set your name to **Edvexa** only (remove jitdeveloper / other names). Otherwise Gmail may show both names like `jitdeveloper, Edvexa`.

Create an app password: Google Account → Security → 2-Step Verification → App passwords.

## After deploy

1. In the app: **Settings → Notifications** → enable **Send email to parent email**.
2. Ensure each student has **Parent Email** filled in.
3. Test: mark a student absent or upload test marks — parent should receive a branded EDVEXA email.

## Institute toggles

| Setting | Controls |
|---------|----------|
| Send email to parent email | All parent emails (absent + results) |
| Notify when test marks uploaded | Result emails only |

Absent emails do not require the result toggle.
