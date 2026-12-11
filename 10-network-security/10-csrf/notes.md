# CSRF (Cross-Site Request Forgery)

> Network Security · Topic 10

## Definition

**Cross-Site Request Forgery (CSRF / XSRF / "sea-surf")** is an attack where a malicious site makes a victim's browser send a **state-changing request** to a site where the victim is already authenticated. Because the browser automatically attaches the victim's **cookies** (session, auth) to requests for that site, the target server cannot distinguish the forged request from a legitimate one.

CSRF abuses the trust a site has in the **user's browser**. The attacker cannot read the response (Same-Origin Policy blocks that) - the damage comes from the *side effect* (transfer money, change email, delete account).

## How it works

1. Victim logs into `bank.com`; the server sets a session cookie `sid=abc123`.
2. Without logging out, the victim visits `evil.com` (link in email, ad, forum post).
3. `evil.com` contains an auto-submitting form or image tag targeting `bank.com`.
4. The victim's browser sends the request to `bank.com` and **automatically attaches** `Cookie: sid=abc123`.
5. `bank.com` sees a valid session and performs the action (e.g. transfer funds).
6. The attacker never sees the response, but the state change already happened.

### Example malicious page

```html
<!-- hosted on https://evil.example -->
<body onload="document.forms[0].submit()">
  <form action="https://bank.example/transfer" method="POST">
    <input type="hidden" name="to" value="attacker-account" />
    <input type="hidden" name="amount" value="5000" />
  </form>
</body>

<!-- GET-based variant: works if the server changes state on GET -->
<img src="https://bank.example/transfer?to=attacker&amount=5000" width="0" height="0" />
```

## Conditions needed for CSRF

| Condition | Why it matters |
|-----------|----------------|
| A relevant **state-changing action** | Something worth forging (transfer, email/password change) |
| **Cookie-based (ambient) authentication** | Browser auto-sends credentials; no token the attacker must know |
| **No unpredictable parameters** | Attacker must be able to construct the whole request (no CSRF token, no current password) |
| Victim is **logged in** and visits attacker content | The ambient credential must exist in the browser |
| Cookie is sent cross-site | `SameSite=None`, or old browsers / Lax exceptions (top-level GET) |

APIs authenticated with `Authorization: Bearer <token>` stored in JS memory are not CSRF-prone, because browsers do not attach that header automatically.

## Key concepts / defenses

### 1. Synchronizer token pattern (stateful)
- Server generates a random, unpredictable token per session (or per request), stores it server-side, and embeds it in forms: `<input type="hidden" name="csrf_token" value="...">`.
- On every state-changing request, the server compares the submitted token with the stored one. The attacker cannot read it (SOP), so cannot forge it.

### 2. Double-submit cookie (stateless)
- Server sets a random value in a cookie **and** the client sends the same value in a header/body field (`X-CSRF-Token`). Server checks they match.
- Weakness: if an attacker can write cookies (subdomain takeover, HTTP MITM), they can plant both. Use the **signed** double-submit variant (HMAC of token bound to session ID).

### 3. SameSite cookies
```http
Set-Cookie: sid=abc123; Secure; HttpOnly; SameSite=Lax
```
| Value | Cross-site behavior |
|-------|---------------------|
| `Strict` | Never sent on cross-site requests (even clicking a link) |
| `Lax` | Sent only on top-level navigations with safe methods (GET link click); not on cross-site POST, iframes, images, fetch. Chrome's default since 2020 |
| `None` | Always sent; requires `Secure` |

SameSite is strong defense-in-depth, but "site" = registrable domain, so a compromised sibling subdomain is same-site.

### 4. Origin / Referer header verification
- Check `Origin` (sent on POST and CORS requests) matches an allowlist; fall back to `Referer`.
- Reject if both are missing on sensitive endpoints (or decide policy carefully). Browsers forbid JS from forging these headers.

### 5. Custom request header for APIs
- Require a header like `X-Requested-With: XMLHttpRequest` or `X-CSRF-Token`. Cross-origin JS can only add custom headers after a **CORS preflight**, which the server will refuse for untrusted origins. HTML forms cannot set custom headers.
- Requires the API to reject requests lacking the header and not use permissive CORS (`Access-Control-Allow-Origin` reflecting any origin with credentials).

### 6. Other measures
- Never change state on `GET` (keep GET safe).
- Re-authentication / step-up (password, OTP) for critical actions.
- Fetch Metadata headers: reject requests with `Sec-Fetch-Site: cross-site` for non-navigational endpoints.
- Note: CORS is **not** a CSRF defense by itself - simple form POSTs are sent without a preflight.

### Express example (synchronizer token, conceptual)

```js
app.use(session({ secret: process.env.SESSION_SECRET,
  cookie: { httpOnly: true, secure: true, sameSite: 'lax' } }));

app.use((req, res, next) => {
  if (!req.session.csrf) req.session.csrf = crypto.randomBytes(32).toString('hex');
  res.locals.csrfToken = req.session.csrf;           // render into forms
  if (['GET', 'HEAD', 'OPTIONS'].includes(req.method)) return next();
  const sent = req.get('x-csrf-token') || req.body._csrf;
  const ok = sent && crypto.timingSafeEqual(Buffer.from(sent), Buffer.from(req.session.csrf));
  return ok ? next() : res.status(403).send('Invalid CSRF token');
});
```
(Lengths must match before `timingSafeEqual`, or it throws - check `sent.length` first in real code.)

### CSRF vs XSS

| Aspect | CSRF | XSS |
|--------|------|-----|
| What is abused | Site's trust in the browser (ambient cookies) | User's trust in the site (attacker script runs in site's origin) |
| Attacker code runs on | Attacker's site | Victim site's origin |
| Can read responses? | No | Yes (full DOM, tokens, data) |
| Defense | Tokens, SameSite, Origin checks | Output encoding, CSP, sanitization |
| Relationship | XSS defeats all CSRF token defenses (script can read the token) | - |

## Real-world example

- 2008: a CSRF in uTorrent's web UI and several home routers allowed changing DNS settings via an `<img>` GET request.
- Classic Netflix (2006) and YouTube (2008) CSRFs allowed adding items to queues / performing actions as the user.
- Modern frameworks ship CSRF protection by default: Django `{% csrf_token %}`, Rails `protect_from_forgery`, Spring Security, ASP.NET antiforgery tokens.

## Advantages / Disadvantages of defenses

| Defense | Pros | Cons |
|---------|------|------|
| Synchronizer token | Strongest, well understood | Server state, needs token in every form/AJAX call |
| Double-submit cookie | Stateless, scales | Vulnerable to cookie injection unless signed |
| SameSite | Zero code, browser-enforced | Not complete (same-site subdomains, old browsers, Lax GET) |
| Origin check | Simple | Header may be missing/stripped by proxies, privacy settings |
| Custom header | Great for SPAs/JSON APIs | Relies on correct CORS config |

## Key points to remember

- CSRF = forged state-changing request riding on the victim's auto-sent cookies.
- Attacker cannot read the response; it is a "blind" write attack.
- Needs: cookie auth + predictable request + logged-in victim.
- Primary defense: CSRF token (synchronizer or signed double-submit); add SameSite=Lax/Strict and Origin checks.
- Keep GET/HEAD/OPTIONS free of side effects.
- Bearer tokens in `Authorization` header are not auto-sent -> not CSRF-prone (but tokens in localStorage are XSS-prone).
- XSS bypasses every CSRF defense.
- Reference: [OWASP CSRF Prevention Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html)

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
