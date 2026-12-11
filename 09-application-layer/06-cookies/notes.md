# HTTP Cookies

> Application Layer (OSI Layer 7) · Topic 6

## Definition

An **HTTP cookie** is a small piece of data (a name=value pair plus attributes) that a **server asks the browser to store** and that the browser **automatically sends back** with later requests to the same site. Because HTTP is **stateless**, cookies are the main way to remember state across requests - login sessions, shopping carts, preferences and tracking. Current specification: **RFC 6265** (HTTP State Management Mechanism), with an update in progress (RFC 6265bis) that adds SameSite.

## How it works

1. Browser sends a first request: `GET /login` (no cookie).
2. Server authenticates the user and replies with a **`Set-Cookie`** response header:
   ```
   HTTP/1.1 200 OK
   Set-Cookie: sessionId=a3fWa; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600
   ```
3. Browser stores the cookie in its **cookie jar**, keyed by domain, path and name.
4. On each subsequent request that matches the cookie's domain, path, scheme (Secure) and SameSite rules, the browser adds a **`Cookie`** request header:
   ```
   GET /dashboard HTTP/1.1
   Host: www.example.com
   Cookie: sessionId=a3fWa; theme=dark
   ```
5. Server reads the cookie, looks up the session, and responds with personalised content.
6. The cookie is removed when it **expires** (Expires/Max-Age), when the browser session ends (session cookie), when the server sends it again with `Max-Age=0` or a past date, or when the user clears it.

Note: the `Cookie` header only carries `name=value` pairs - attributes are never sent back to the server. JavaScript can read/write non-HttpOnly cookies via `document.cookie`.

## Key concepts / types

### Cookie attributes

| Attribute | Example | Meaning |
|---|---|---|
| Expires | `Expires=Wed, 21 Oct 2026 07:28:00 GMT` | Absolute expiry date. Without Expires/Max-Age it is a session cookie |
| Max-Age | `Max-Age=3600` | Lifetime in seconds; takes precedence over Expires. `0` or negative deletes the cookie |
| Domain | `Domain=example.com` | Which hosts receive it. If set, the cookie is sent to the domain **and all subdomains**. If omitted, it is **host-only** (exact host, no subdomains). Cannot be set to a public suffix (e.g. `.com`) or an unrelated domain |
| Path | `Path=/app` | Only sent for URLs under this path |
| Secure | `Secure` | Only sent over HTTPS (and only settable from secure origins in modern browsers) |
| HttpOnly | `HttpOnly` | Not accessible from JavaScript (`document.cookie`) - mitigates theft via XSS |
| SameSite | `SameSite=Strict / Lax / None` | Controls whether the cookie is sent on **cross-site** requests (CSRF protection) |
| Partitioned | `Partitioned` | CHIPS - stores the cookie in a separate jar per top-level site (requires `Secure`); used for embedded third-party content |

Cookie name prefixes: **`__Secure-`** (must have Secure) and **`__Host-`** (must have Secure, `Path=/`, and no Domain - locked to one host).

### SameSite values

| Value | Sent on same-site requests | Sent on cross-site top-level navigation (link click, GET) | Sent on cross-site subrequests (iframe, img, fetch, POST form) |
|---|---|---|---|
| Strict | Yes | No | No |
| Lax (browser default when not specified in Chrome/Edge) | Yes | Yes (safe methods like GET) | No |
| None | Yes | Yes | Yes - **requires `Secure`** |

"Site" = scheme + registrable domain (eTLD+1), e.g. `https://example.com` - so `a.example.com` and `b.example.com` are same-site but cross-origin.

### Types of cookies

| Type | Description |
|---|---|
| Session cookie | No Expires/Max-Age; deleted when the browser session ends (browsers with "restore session" may keep them) |
| Persistent cookie | Has Expires/Max-Age; survives browser restarts until expiry |
| First-party cookie | Set by the site shown in the address bar |
| Third-party cookie | Set by a different site embedded in the page (ads, widgets) - see next topic |
| Secure / HttpOnly cookie | Restricted by those attributes |
| Zombie / supercookie | Re-created after deletion from other storage; abusive tracking |

### Size and count limits (RFC 6265 minimums, browsers follow roughly these)

- At least **4096 bytes per cookie** (name + value + attributes).
- At least **50 cookies per domain** (browsers allow around 150-180).
- At least **3000 cookies total**.
- All cookies are sent on **every matching request**, so large cookies waste bandwidth.

### Security issues

| Threat | How cookies are involved | Mitigation |
|---|---|---|
| XSS (Cross-Site Scripting) | Injected script reads `document.cookie` and sends the session ID to the attacker | **HttpOnly**, Content Security Policy, output encoding |
| CSRF (Cross-Site Request Forgery) | Malicious site makes the browser send a request to the target site; the browser attaches the victim's cookies automatically | **SameSite=Lax/Strict**, anti-CSRF tokens, checking `Origin`/`Referer` |
| Session hijacking / sniffing | Cookie captured over plain HTTP | **Secure**, HTTPS everywhere, **HSTS** |
| Session fixation | Attacker sets a known session ID before the victim logs in | Regenerate session ID after login |
| Cookie tossing (subdomain) | A compromised subdomain sets cookies for the parent domain | `__Host-` prefix, avoid broad `Domain` |
| Tracking / privacy | Persistent IDs follow users | Consent, third-party cookie restrictions |

### Cookies vs localStorage vs sessionStorage

| Feature | Cookies | localStorage | sessionStorage |
|---|---|---|---|
| Capacity | About 4 KB per cookie | About 5-10 MB per origin | About 5 MB per origin |
| Sent to server automatically | **Yes, with every request** | No | No |
| Expiry | Expires/Max-Age or session end | Never (until cleared) | When the tab/window closes |
| Scope | Domain + path (can include subdomains) | Origin (scheme + host + port) | Origin **and** the single tab |
| Accessible from JS | Yes, unless HttpOnly | Yes | Yes |
| Set by server | Yes (`Set-Cookie`) | No | No |
| Vulnerable to XSS | Not if HttpOnly | Yes (any script can read it) | Yes |
| Vulnerable to CSRF | Yes (auto-sent) | No | No |
| Typical use | Session IDs, auth, server-side state | Preferences, cached app data | Per-tab temporary state (multi-step form) |

## Real-world example

Login on an e-commerce site:

```
POST /login  ->  Set-Cookie: __Host-sid=9f8e7d; Path=/; Secure; HttpOnly; SameSite=Lax
                 Set-Cookie: cart=3items; Max-Age=604800; Path=/; Secure; SameSite=Lax
```

- `__Host-sid` is a session cookie for the login session - inaccessible to JS, HTTPS only, not sent on cross-site POSTs.
- `cart` persists for 7 days.

Inspect in the browser: DevTools > Application > Storage > Cookies; or `curl -c jar.txt -b jar.txt https://example.com`. Reference: [MDN - Using HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies), [RFC 6265](https://www.rfc-editor.org/rfc/rfc6265).

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Adds state to stateless HTTP | Sent with every request - bandwidth overhead |
| Automatic - no client code needed | Small size (4 KB) |
| Server-controlled lifetime and scope | CSRF risk because they are auto-sent |
| HttpOnly/Secure/SameSite give strong protection | Privacy concerns (tracking), consent requirements |
| Supported by every browser | Can be stolen via XSS (if not HttpOnly) or plain HTTP (if not Secure) |

## Key points to remember

- Server sets with **`Set-Cookie`** (response); browser sends with **`Cookie`** (request) - only name=value is sent back.
- Spec: **RFC 6265** (+ 6265bis for SameSite).
- No Expires/Max-Age = **session cookie**; with them = **persistent**. Max-Age beats Expires.
- **Domain** omitted = host-only; set = includes subdomains. **Path** restricts by URL path.
- **Secure** = HTTPS only; **HttpOnly** = no JS access (XSS); **SameSite** = cross-site control (CSRF).
- **SameSite=None requires Secure**; Chrome defaults to **Lax** when SameSite is missing.
- **Partitioned** (CHIPS) = per-top-level-site cookie jar for embedded content.
- Limits: about 4 KB per cookie, around 50+ per domain.
- Cookies are auto-sent (CSRF risk); localStorage is not (XSS risk). Store session tokens in HttpOnly cookies.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
