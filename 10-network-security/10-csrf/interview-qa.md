# CSRF (Cross-Site Request Forgery) — Interview Questions & Answers

## Basic

### Q1. What is CSRF?
An attack where a malicious site causes the victim's browser to send an authenticated, state-changing request to another site (where the victim is logged in). The browser auto-attaches cookies, so the server trusts the forged request.

### Q2. Can the attacker read the response of a CSRF request?
No. The Same-Origin Policy prevents the attacker's page from reading cross-origin responses. CSRF is a "blind" attack that relies only on the side effect.

### Q3. What conditions make an endpoint vulnerable?
- It performs a state-changing action.
- It relies only on cookies (or HTTP Basic / client certs) for authentication.
- All request parameters are predictable (no secret token).
- Cookies are sent on cross-site requests.

### Q4. What is a CSRF token?
A random, unpredictable, session-bound value that the server embeds in forms/pages and requires on every state-changing request. An attacker on another origin cannot read it, so cannot include it.

### Q5. What does the SameSite cookie attribute do?
Controls whether the cookie is sent on cross-site requests: `Strict` (never), `Lax` (only top-level GET navigations - default in modern Chrome), `None` (always, must be `Secure`). `Lax`/`Strict` block most CSRF.

## Intermediate

### Q6. Synchronizer token vs double-submit cookie?
| | Synchronizer | Double-submit |
|-|--------------|---------------|
| State | Stored server-side in session | Stateless (cookie + header must match) |
| Risk | Minimal | Cookie injection via subdomain/MITM, unless HMAC-signed and bound to session |
| Fit | Server-rendered apps | Stateless APIs / horizontally scaled services |

### Q7. Is a REST API using JWT vulnerable to CSRF?
Depends on where the JWT lives. In the `Authorization: Bearer` header (set by JS) - not vulnerable, browsers do not add it automatically. In a cookie - yes, vulnerable like any cookie session; needs SameSite + CSRF token or custom header check.

### Q8. Does CORS protect against CSRF?
No. CORS controls whether JS can **read** cross-origin responses and gates non-simple requests behind a preflight. A plain HTML form POST (`application/x-www-form-urlencoded`, `multipart/form-data`, `text/plain`) is a "simple request": it is sent without preflight and its side effect happens. Requiring a custom header or JSON content type forces a preflight, which helps only if CORS is configured strictly.

### Q9. CSRF vs XSS?
CSRF: attacker makes the browser send requests *to* the target from another site; cannot read data. XSS: attacker runs script *inside* the target origin; can read data, steal tokens and perform any action. XSS defeats CSRF defenses, so fixing XSS is a prerequisite.

### Q10. Why should GET requests never change state?
GET can be triggered by `<img>`, `<link>`, `<script>`, prefetchers and top-level links that `SameSite=Lax` still allows. Tokens in GET URLs also leak via logs and Referer. HTTP defines GET as safe; side effects belong in POST/PUT/PATCH/DELETE.

## Advanced

### Q11. You set `SameSite=Lax` on the session cookie. Is CSRF fully solved?
Not fully. Gaps: state-changing GET endpoints (Lax allows top-level GET), attacks from a compromised or user-controlled **same-site** subdomain (`evil.example.com` vs `app.example.com`), browsers without SameSite support, and Chrome's former 2-minute "Lax+POST" window for fresh cookies without an explicit attribute. Keep tokens or Origin checks as the primary control.

### Q12. Design CSRF protection for a SPA calling a JSON API on the same site with cookie sessions.
- Session cookie: `HttpOnly; Secure; SameSite=Lax` (or Strict).
- On login, set a readable `XSRF-TOKEN` cookie (signed, bound to session); SPA copies it into `X-XSRF-TOKEN` header (Angular/axios do this automatically).
- Server verifies header == HMAC-valid token for the current session.
- Only accept `Content-Type: application/json`, strict CORS allowlist, verify `Origin`.

### Q13. A login form has no CSRF protection. Does it matter?
Yes - **login CSRF**: the attacker logs the victim into the *attacker's* account. The victim then saves data (card, search history, documents) into the attacker's account. Protect login forms with a pre-session token and Origin checks.

### Q14. How would you test an app for CSRF?
1. Capture a state-changing request (Burp/DevTools).
2. Remove or alter the token, change method to GET, drop `Origin`/`Referer` - see if it still succeeds.
3. Check if token is tied to the session (swap with another user's token).
4. Build a PoC HTML form on another origin and submit while logged in.
5. Inspect cookie attributes (`SameSite`, `Secure`) and CORS headers (reflected origin with credentials).

### Q15. Explain Fetch Metadata as a CSRF defense.
Modern browsers send `Sec-Fetch-Site` (`same-origin`, `same-site`, `cross-site`, `none`), `Sec-Fetch-Mode`, `Sec-Fetch-Dest`. A server-side "resource isolation policy" rejects requests with `Sec-Fetch-Site: cross-site` unless they are top-level navigations with safe methods. These headers cannot be set by page JS, so it is a cheap, robust extra layer.
