# Deploy EDVANTA for free

Stack: **Vercel** (frontend) + **Render** (backend) + **Neon** (PostgreSQL).

| Layer | Free service | URL example |
|-------|--------------|-------------|
| Frontend | [Vercel](https://vercel.com) | `https://edvanta.vercel.app` |
| Backend | [Render](https://render.com) | `https://edvanta-api.onrender.com` |
| Database | [Neon](https://neon.tech) | PostgreSQL (no public URL needed) |

> **Do not use the `h2` profile in production.** Set `SPRING_PROFILES_ACTIVE=prod` on Render.

---

## Step 1 — PostgreSQL on Neon (free)

1. Sign up at [neon.tech](https://neon.tech)
2. **New project** → name e.g. `edvanta`
3. Open **Connection details** → copy:
   - Host, database, user, password
4. Build JDBC URL:

```text
jdbc:postgresql://<HOST>/<DATABASE>?sslmode=require
```

Example:

```text
jdbc:postgresql://ep-cool-name-123456.us-east-2.aws.neon.tech/neondb?sslmode=require
```

Flyway runs automatically when the backend starts — tables are created on first boot.

---

## Step 2 — Backend on Render (free)

1. Push this repo to GitHub (already at `jitu0909/Education-Acadine-Service`)
2. Sign up at [render.com](https://render.com) → **New +** → **Web Service**
3. Connect GitHub repo
4. Settings:

| Field | Value |
|-------|--------|
| Name | `edvanta-api` |
| Region | Singapore or closest to you |
| Branch | `main` |
| Root Directory | *(leave empty — uses repo root)* |
| Runtime | **Docker** |
| Dockerfile Path | `backend/Dockerfile` |
| Docker Context | `backend` |

5. **Environment variables:**

| Key | Value |
|-----|--------|
| `SPRING_PROFILES_ACTIVE` | `prod` |
| `DB_URL` | `jdbc:postgresql://...?sslmode=require` |
| `DB_USER` | Neon user |
| `DB_PASSWORD` | Neon password |
| `JWT_SECRET` | Long random string (32+ chars) |
| `CORS_ALLOWED_ORIGINS` | `https://YOUR-APP.vercel.app` *(set after Step 3)* |
| `PUBLIC_BASE_URL` | `https://YOUR-APP.vercel.app` |

6. **Create Web Service** → wait for deploy (~5–10 min first time)
7. Copy your API URL, e.g. `https://edvanta-api.onrender.com`

**Note:** Render free tier sleeps after ~15 min idle. First request after sleep may take 30–60 seconds.

**Health check:** `/actuator/health`

---

## Step 3 — Frontend on Vercel (free)

1. Sign up at [vercel.com](https://vercel.com)
2. **Add New → Project** → import `Education-Acadine-Service` from GitHub
3. Settings:

| Field | Value |
|-------|--------|
| Framework Preset | Next.js |
| Root Directory | `frontend` |
| Build Command | `npm run build` |
| Output Directory | `.next` (default) |

4. **Environment variable:**

| Key | Value |
|-----|--------|
| `NEXT_PUBLIC_API_URL` | `https://edvanta-api.onrender.com` *(your Render URL)* |

5. **Deploy**
6. Copy your site URL, e.g. `https://education-acadine-service.vercel.app`

---

## Step 4 — Link frontend ↔ backend

Go back to **Render → edvanta-api → Environment** and update:

```text
CORS_ALLOWED_ORIGINS=https://your-vercel-url.vercel.app
PUBLIC_BASE_URL=https://your-vercel-url.vercel.app
```

Save → Render redeploys automatically.

---

## Step 5 — First login (production)

Demo data (`EDVANTA-DEMO`) exists **only with the local `h2` profile**.

On production you get one seeded account:

| Email | Password | Role |
|-------|----------|------|
| `superadmin@edvanta.com` | `admin123` | Super Admin |

Then:

1. Open `https://your-app.vercel.app/login`
2. Log in as super admin
3. **Super Admin → Institutes** → create your institute
4. Create institute admin, teachers, students as usual

**Change the super admin password after first login.**

---

## Local dev vs production

| | Local (now) | Production |
|---|-------------|------------|
| Backend | `mvn spring-boot:run -Dspring-boot.run.profiles=h2` | Render + `prod` profile |
| Database | H2 file | Neon PostgreSQL |
| Frontend | `npm run dev` | Vercel |
| API URL | `.env.local` | Vercel env var |

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Frontend “Failed to fetch” | Check `NEXT_PUBLIC_API_URL` on Vercel matches Render URL |
| CORS error | Set `CORS_ALLOWED_ORIGINS` to exact Vercel URL (no trailing slash) |
| Backend crash on start | Verify `DB_URL` includes `?sslmode=require` |
| Slow first load | Render free tier waking from sleep — normal |
| Login works locally, not online | Production has no demo tenant — create institute via super admin |

---

## Optional: deploy with Render Blueprint

Repo includes `render.yaml`. On Render: **New + → Blueprint** → select repo → fill `DB_*`, `CORS_*`, `PUBLIC_BASE_URL` when prompted.

---

## Cost

All three tiers above have free plans suitable for demos and small institutes. Upgrade when you need always-on backend, more DB storage, or custom domain.
