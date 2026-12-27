# BGN local AI backend — 8 GB RAM starter

This is a local development scaffold. It is not deployed or connected to the public GitHub Pages site. It uses Ollama on the same Windows PC and needs no paid AI API.

## Setup (Windows PowerShell)

1. Install Python 3.11+ and Ollama.
2. Run `ollama pull qwen2.5:1.5b`.
3. In this folder run:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
py -c "import secrets; print(secrets.token_urlsafe(48))"
```

Copy the generated secret into `.env` as `BGN_API_KEY`. Never commit `.env`.

4. Start the local API:

```powershell
uvicorn main:app --host 127.0.0.1 --port 8000
```

It binds to loopback only. Do not change to `0.0.0.0`; never expose Ollama port 11434 publicly.

## Test

```powershell
$env:BGN_API_KEY = "your-local-secret"
$headers = @{ Authorization = "Bearer $env:BGN_API_KEY" }
$body = @{ task = "summarize"; text = "Paste at least twenty characters of source text."; language = "mr" } | ConvertTo-Json
Invoke-RestMethod -Uri http://127.0.0.1:8000/v1/draft -Method Post -Headers $headers -ContentType "application/json" -Body $body
```

## Security boundaries

- Bearer authentication, strict input limits, exact-origin CORS allowlist, timeouts and basic single-process rate limiting are included.
- The in-memory rate limiter is not production-grade or shared between workers.
- CORS is not authentication. Do not expose this service publicly as-is.
- Public deployment requires managed authentication, shared rate limiting, TLS, secret management, monitoring, abuse controls, retention/backup policy, and security testing.
- Do not send personal, customer, medical, payment, or confidential information to the model.
- AI output is unverified draft material. Human editors must check every factual claim and approve publication.
- No auto-publishing, payment processing, or customer database is implemented.

GitHub Pages serves static files only and cannot run this Python backend. A separate hosting decision and security review are required before connecting it to the public site.


## 5. Local admin login and private drafts

The API now includes a local-only admin interface at `http://127.0.0.1:8000/admin`. It stores drafts in a local SQLite database and records basic login/logout/draft-save audit events.

Generate an Argon2 password hash and a separate session secret:

```powershell
python -c "from pwdlib import PasswordHash; print(PasswordHash.recommended().hash('YOUR-LONG-UNIQUE-PASSWORD'))"
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

Place the resulting hash in `BGN_ADMIN_PASSWORD_HASH` and the random secret in `BGN_SESSION_SECRET` in your private `.env`. Do not store the plaintext admin password in source control. Restart Uvicorn after configuration.

The session cookie is HttpOnly and SameSite=Strict, with CSRF token validation on state-changing requests. The cookie Secure flag is configurable. It is false only for loopback HTTP development; for any HTTPS deployment set `BGN_COOKIE_SECURE=true`. Never deploy this app publicly without TLS and a separate production security review.

Back up the `data` folder while the service is stopped, or use a SQLite-aware backup process. Restrict Windows folder permissions to your user account. This is a local prototype, not a multi-user production CMS. No publish endpoint exists.


## 6. Local lead intake prototype

The local API accepts consent-required business inquiries at `POST /v1/leads`. It stores company, industry, city, requested service, budget band, contact name, one contact method, consent flag, status, and timestamp in the local SQLite database. Admins can view up to 200 recent leads at `GET /admin/leads` and update pipeline status with `PATCH /admin/leads/{id}` after login and CSRF validation.

Allowed budget values: `under_10k`, `10k_25k`, `25k_50k`, `50k_100k`, `over_100k`. Consent must be explicitly true, and at least one contact method is required.

**Important:** This is still a local prototype. The public GitHub Pages site is not connected to it. Do not submit real customer data until a public privacy notice, retention/deletion process, TLS, production-grade abuse protection, secure hosting, managed authentication, backups, and a security review are in place. The example CORS origin is restricted to the local admin origin.