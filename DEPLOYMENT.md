# JobConnect — Free Deployment Guide

This guide deploys the **existing** JobConnect app without rewriting it:

| Component | Free provider | Service |
|---|---|---|
| Frontend (React 19 + Vite 8) | Render | Static Site (`jobconnect-frontend`) |
| Backend (Spring Boot 4.1.2 / Java 21) | Render | Free Web Service (`jobconnect-backend`, built from existing `Dockerfile`) |
| Database (MySQL-compatible) | TiDB Cloud Starter | MySQL-protocol database on port 4000 with TLS |

All configuration is in `render.yaml`, `Dockerfile`, `src/main/resources/application-prod.properties`, and `.env.example`. **No credentials are stored in the repository.**

---

## 1. Create the free database (TiDB Cloud Starter)

1. Sign up at [tidbcloud.com](https://tidbcloud.com) (free Starter plan, no credit card).
2. **Create Resource → Starter → MySQL-compatible**, choose a region and name, and create the cluster (~30 seconds).
3. Click **Connect → Public → General** and:
   - Click **Generate Password** and save it securely (it is shown only once).
   - Note the **Host**, port **4000**, and **Username** (it includes your account prefix, e.g. `xxxxxx.root`).
   - Under **Firewall / Allowed IP Addresses**, choose **Allow Access from Anywhere** (`0.0.0.0/0`). Render Free Web Services do not have static outbound IPs. Access is still TLS-enforced.
4. Create a dedicated database (e.g. `jobconnect_db`) using the TiDB Cloud SQL editor:

```sql
CREATE DATABASE IF NOT EXISTS jobconnect_db CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
```

5. Construct the JDBC URL (system Java CA certificates trust TiDB Cloud's Let's Encrypt certificate, so no CA file is needed):

```text
jdbc:mysql://<tidb-host>:4000/jobconnect_db?sslMode=VERIFY_IDENTITY&enabledTLSProtocols=TLSv1.2,TLSv1.3
```

> **Schema / migrations:** the project has no SQL migration files. Hibernate `spring.jpa.hibernate.ddl-auto=update` creates/updates all 7 tables from the existing JPA entities on the first backend start (non-destructive; it does not drop tables or data). After the first successful deploy, verify with `SHOW TABLES;` in TiDB Cloud: `users`, `jobs`, `job_applications`, `company_profiles`, `saved_jobs`, `interviews`, `notifications`.

---

## 2. Deploy frontend + backend on Render (Free)

1. Push this updated repository to GitHub (including `render.yaml`, `Dockerfile`, `DEPLOYMENT.md`, `.env.example`).
2. In Render Dashboard: **New + → Blueprint → Connect your GitHub repository → select this repo**.
3. Render reads `render.yaml` and prompts for `sync: false` secret variables. Enter:

| Variable | Value |
|---|---|
| `SPRING_DATASOURCE_URL` | JDBC URL from step 1.5 |
| `SPRING_DATASOURCE_USERNAME` | Prefixed TiDB user, e.g. `xxxxxx.root` |
| `SPRING_DATASOURCE_PASSWORD` | Generated TiDB password |

`APP_JWT_SECRET` is generated automatically by Render (`generateValue: true`, Base64 256-bit). You may replace it with your own `openssl rand -base64 48` value if preferred. **Never commit it.**

4. Click **Apply**. Render creates:
   - **`jobconnect-backend`** — Free Web Service, `runtime: docker` (uses existing `Dockerfile`: Maven 3.9.9 / Java 21 build → Java 21 JRE, `java -Dserver.port=${PORT:-8080} -jar app.jar`). Health check path: `/actuator/health`. `SPRING_PROFILES_ACTIVE=prod`.
   - **`jobconnect-frontend`** — Static Site, root directory `frontend`, build command `npm ci && npm run build`, publish directory `frontend/dist`, SPA rewrite `/* → /index.html`, build-time variable `VITE_API_BASE_URL=https://jobconnect-backend.onrender.com/api`.

5. **If Render appends a suffix** to a service name (e.g. `jobconnect-backend-a1b2`), update these two values to the real URLs and redeploy the affected service(s):
   - Frontend `VITE_API_BASE_URL` → `https://<actual-backend>.onrender.com/api`
   - Backend `CORS_ALLOWED_ORIGINS` → include `https://<actual-frontend>.onrender.com`

### Manual setup (alternative to Blueprint)

**Static Site**

| Field | Value |
|---|---|
| Root Directory | `frontend` |
| Build Command | `npm ci && npm run build` |
| Publish Directory | `frontend/dist` |
| Environment (build-time) | `VITE_API_BASE_URL=https://<backend>.onrender.com/api` |

**Web Service**

| Field | Value |
|---|---|
| Runtime | Docker (uses root `Dockerfile`) |
| Plan | Free |
| Health Check Path | `/actuator/health` |
| Environment | `SPRING_PROFILES_ACTIVE=prod`, `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`, `APP_JWT_SECRET`, `APP_JWT_EXPIRATION=86400000`, `CORS_ALLOWED_ORIGINS=https://<frontend>.onrender.com,http://localhost:5173` |

If you instead choose a native Java runtime (not Docker), use Build Command `./mvnw -B -DskipTests package` and Start Command `java -Dserver.port=$PORT -jar target/jobconnect-0.0.1-SNAPSHOT.jar` (`application-prod.properties` also maps `server.port=${PORT:8080}`).

---

## 3. Verify the deployment

Set `BACKEND=https://<backend>.onrender.com` and `FRONTEND=https://<frontend>.onrender.com`.

> **Opening the backend root URL (`https://<backend>.onrender.com/`) returns HTTP 401 `{"message":"Authentication required"}` by design.** There is no endpoint mapped to `/`, and every path other than `/actuator/health`, `/api/auth/**`, and `GET /api/jobs/**` requires a Bearer JWT. Always check **`$BACKEND/actuator/health`** for backend status; the frontend is served separately at `$FRONTEND`.

```bash
# Health check (Render uses /actuator/health; public, no JWT required)
curl -i "$BACKEND/actuator/health"
# expected: 200 {"groups":["liveness","readiness"],"status":"UP"}
# If the database is unreachable at runtime, Actuator's db health indicator
# makes this return 503 {"status":"DOWN"} (details are hidden from the public).

# CORS preflight from the deployed frontend
curl -i -X OPTIONS "$BACKEND/api/auth/login" \
  -H "Origin: $FRONTEND" -H "Access-Control-Request-Method: POST"
# expected: 204 with Access-Control-Allow-Origin: $FRONTEND

# Registration (JOB_SEEKER and RECRUITER)
curl -i -X POST "$BACKEND/api/auth/register" -H "Content-Type: application/json" \
  -d '{"fullname":"Test Seeker","email":"seeker@example.com","password":"strongpass123","phone":"123456","location":"Remote","role":"JOB_SEEKER"}'

# Login (save the "token" from the response)
curl -i -X POST "$BACKEND/api/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"seeker@example.com","password":"strongpass123"}'

# Invalid credentials must return 401 JSON, not 500
curl -i -X POST "$BACKEND/api/auth/login" -H "Content-Type: application/json" \
  -d '{"email":"seeker@example.com","password":"wrong"}'
```

With `TOKEN=<jwt from login>` test the protected flows:

```bash
# Public job listing & search
curl "$BACKEND/api/jobs"
curl "$BACKEND/api/jobs/search?keyword=developer"

# Create a job as RECRUITER (use a recruiter token)
curl -i -X POST "$BACKEND/api/jobs" -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Backend Engineer","description":"Spring Boot role","company":"Acme","location":"Remote","jobType":"Full Time","salary":"100k"}'

# Unauthenticated POST to /api/jobs must return 401
curl -i -X POST "$BACKEND/api/jobs" -H "Content-Type: application/json" -d '{}'

# Apply, view, archive/restore applications (JOB_SEEKER token)
curl -i -X POST "$BACKEND/api/applications/1" -H "Authorization: Bearer $TOKEN"
curl "$BACKEND/api/applications/my" -H "Authorization: Bearer $TOKEN"
curl -i -X PUT "$BACKEND/api/applications/1/archive" -H "Authorization: Bearer $TOKEN"

# Recruiter: view & update application status, schedule interview, download resume
curl "$BACKEND/api/applications/job/1" -H "Authorization: Bearer $TOKEN"
curl -i -X PUT "$BACKEND/api/applications/1/status?status=ACCEPTED" -H "Authorization: Bearer $TOKEN"
curl -i "$BACKEND/api/applications/1/resume" -H "Authorization: Bearer $TOKEN"

# Saved jobs, notifications, interviews, profiles
curl "$BACKEND/api/saved-jobs/my" -H "Authorization: Bearer $TOKEN"
curl "$BACKEND/api/notifications" -H "Authorization: Bearer $TOKEN"
curl "$BACKEND/api/notifications/unread-count" -H "Authorization: Bearer $TOKEN"
curl "$BACKEND/api/interviews/my" -H "Authorization: Bearer $TOKEN"
curl "$BACKEND/api/users/profile" -H "Authorization: Bearer $TOKEN"
curl "$BACKEND/api/company-profile" -H "Authorization: Bearer $TOKEN"
```

Then open `$FRONTEND` in a browser and smoke-test:
1. Register and log in as **Job Seeker** and as **Recruiter** (the UI requires selecting the matching account type at login).
2. Recruiter: post a job, edit company profile, view applicants, accept/reject, schedule an interview, download a resume.
3. Job Seeker: search jobs, save/unsave a job, apply, upload a PDF resume + photo, archive/restore applications, check notifications.
4. Forgot/reset password: the reset token is printed to the **Render backend logs** (no email provider is configured).

---

## 4. Free-tier limits and known constraints

- **Render Free Web Service**: 750 instance hours/month per workspace; spins down after 15 minutes of inactivity and takes ~1 minute to wake on the next request (first request after idle may feel slow). Outbound bandwidth and build minutes are shared across the workspace (Hobby: 5 GB bandwidth, 500 build minutes/month).
- **Ephemeral filesystem on Render Free**: uploaded resumes, profile photos, and company logos are stored under `uploads/` on the instance disk and are lost on restart/redeploy/spin-down. Database records persist normally in TiDB Cloud. Permanent file storage would require an external object-storage account (not configured here).
- **TiDB Cloud Starter**: 5 GiB row storage + 50 million request units/month, up to 400 connections, scales to zero when idle, no credit card, no expiration. Compute pauses when monthly quota is exhausted. TLS is required; Render Free needs "Allow Access from Anywhere" in the TiDB firewall because its outbound IPs are not static.
- **SMTP**: Render blocks outbound ports 25/465/587, and this project does not configure a mail sender. Password reset therefore remains console-token based (unchanged from the existing feature).
- **No Render Free Postgres was used**: Render's free Postgres expires after 30 days and deletes data, whereas TiDB Cloud Starter has no expiry.

### Health-check troubleshooting

| Symptom | Cause / fix |
|---|---|
| `401 {"message":"Authentication required"}` at the backend root `/` | Expected: root is not a public endpoint. Use `/actuator/health`. |
| `503` with empty body right after idle | Render Free instance is waking up (~1 minute). Retry. |
| `503 {"status":"DOWN"}` at `/actuator/health` | Actuator's `db` health indicator cannot reach TiDB. Verify `SPRING_DATASOURCE_URL/USERNAME/PASSWORD`, TLS parameters, and that TiDB Cloud firewall allows `0.0.0.0/0` (Render Free has no static IP). Check Render logs for the underlying JDBC error. |
| Deploy fails immediately with `Failed to bind properties under 'spring.datasource.hikari.connection'` | Database unreachable during startup. Fix the TiDB credentials/firewall, then manually redeploy. |

Run `./mvnw test` locally to verify the public health endpoint, active database health contributor, and protected endpoint rules without touching any real database (tests use in-memory H2).

---

## 5. Local development

1. Copy `.env.example` to `.env` and fill in local MySQL (or TiDB) credentials and a generated `APP_JWT_SECRET` (`openssl rand -base64 48`).
2. Load the variables into your shell (or IDE run configuration).
3. Backend: `./mvnw spring-boot:run` (Windows: `mvnw.cmd spring-boot:run`) — requires Java 21+; the Maven wrapper downloads Maven on first run.
4. Frontend: `cd frontend && npm install && npm run dev` (requires Node >= 22). Set `VITE_API_BASE_URL=http://localhost:8080/api` if you want to override the default.

## 6. Security checklist

- Passwords are hashed with **BCrypt** (existing `SecurityConfig`).
- JWT signing secret comes only from `APP_JWT_SECRET` (no hardcoded secret in tracked files).
- CORS origins come from `CORS_ALLOWED_ORIGINS` (no hardcoded production origins in controllers).
- `/api/auth/**`, `/actuator/health`, and `GET /api/jobs/**` are public; all other endpoints require a valid JWT. `JwtAuthenticationFilter` explicitly skips `/actuator/health` and CORS preflight.
- Request DTOs are validated with Bean Validation; global exception handling returns clean JSON errors (400/401/403/404/409) without stack traces.
- `.gitignore` excludes `.env`, `.env.*`, `uploads/`, `target/`, and `frontend/node_modules/`; never commit real credentials.
