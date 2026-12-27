# BGN security hardening — Phase 1

## Current architecture

- Public website: static HTML/CSS/JavaScript hosted on GitHub Pages.
- News data: public `news.json`.
- `admin.html`: public client-side draft/export utility only. `noindex` is not access control.
- AI backend: separate local FastAPI + Ollama service; not deployed and not connected to the public site in this phase.
- Payments: static UPI QR with manual verification only. Never treat a browser message or screenshot as proof of payment.

## Changes in this phase

- Add a restrictive Content Security Policy meta policy to the public pages.
- Add a strict referrer policy.
- Only load story images and source links using HTTPS.
- Keep dynamic story content rendered as text nodes, not HTML.
- Validate editor source and image URLs, cap source count and text sizes.
- Publish a responsible-disclosure policy and a security contact file.

## Important GitHub Pages limitations

GitHub Pages does not provide per-site custom response headers through this repository. A CSP meta policy is a useful baseline but cannot replace response headers. In particular, `frame-ancestors`, `X-Frame-Options`, `Strict-Transport-Security`, `Permissions-Policy`, and `X-Content-Type-Options` should be configured as HTTP response headers if a CDN or hosting layer is introduced. Do not claim those protections are active until verified in live HTTP responses.

The editor page is publicly downloadable. `robots.txt`, `noindex`, and hidden links do not secure it. Do not put credentials, private drafts, customer data, or unpublished sensitive information in it. A real admin system requires server-side authentication, authorization, CSRF protection, audit logs, and private storage.

## AI backend safety requirements

- Bind Ollama to loopback only; never expose port 11434 to the public internet.
- Keep the API secret in a local environment variable. Never commit `.env`.
- Restrict CORS to the exact frontend origin; do not use wildcard origins with credentials.
- Require bearer authentication for AI endpoints; rotate the secret if exposed.
- Validate request size and content; rate-limit requests.
- Use strict timeouts and handle model errors without leaking stack traces.
- Treat model output as untrusted. Escape/render it as text and require human editorial approval.
- Do not automatically publish AI-generated news.
- Do not send personal/customer/payment data to the model.
- Back up SQLite and restrict filesystem permissions.

## Operational checklist

- Enable GitHub two-factor authentication and use least-privilege tokens.
- Protect the default branch; require review before merging security-sensitive changes.
- Review GitHub security alerts and update dependencies regularly.
- Keep a private backup before major changes.
- Test the live site after every deployment and verify CSP in browser developer tools.
- Perform periodic dependency, accessibility, and security reviews.

This is a security baseline, not a guarantee of immunity from attacks. Review it whenever the hosting, data, authentication, or payment architecture changes.
