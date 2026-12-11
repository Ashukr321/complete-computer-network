# HTTP Cookies — Interview Questions & Answers

## Basic

### Q1. What is a cookie and why is it needed?
A small name=value piece of data a server stores in the browser via `Set-Cookie`, which the browser sends back in the `Cookie` header on later requests. HTTP is stateless, so cookies provide state: sessions, carts, preferences, tracking.

### Q2. Which headers are used for cookies?
- `Set-Cookie` (response header, server to browser) - one header per cookie, with attributes.
- `Cookie` (request header, browser to server) - all matching cookies as `name=value; name2=value2`, no attributes.

### Q3. Session cookie vs persistent cookie?
A session cookie has no `Expires` or `Max-Age` and is deleted when the browser session ends. A persistent cookie has an expiry and survives restarts until then. If both are given, `Max-Age` wins.

### Q4. What do the Secure and HttpOnly attributes do?
- **Secure**: cookie sent only over HTTPS - prevents sniffing on plain HTTP.
- **HttpOnly**: cookie cannot be read by JavaScript (`document.cookie`) - limits theft through XSS.

### Q5. What is the size limit of a cookie?
RFC 6265 requires browsers to support at least 4096 bytes per cookie, 50 cookies per domain and 3000 in total. In practice about 4 KB per cookie and roughly 150-180 per domain.

## Intermediate

### Q6. Explain SameSite Strict, Lax and None.
- **Strict**: never sent on cross-site requests, even when clicking a link to the site.
- **Lax**: sent on same-site requests and cross-site top-level GET navigations, not on cross-site POST/iframe/image/fetch. Default in Chrome when unspecified.
- **None**: sent on all requests including cross-site; **must** be combined with `Secure`.

### Q7. How do the Domain and Path attributes work?
- No `Domain`: host-only cookie - sent only to the exact host that set it.
- `Domain=example.com`: sent to `example.com` and all subdomains. A site cannot set a cookie for an unrelated domain or a public suffix like `.com`.
- `Path=/app`: sent only for URLs under `/app`. Path is not a security boundary.

### Q8. Cookies vs localStorage vs sessionStorage?
Cookies: about 4 KB, sent automatically with every request, server-settable, can be HttpOnly. localStorage: about 5-10 MB, persistent, JS-only, not sent to the server, per origin. sessionStorage: like localStorage but per tab and cleared when the tab closes.

### Q9. How do you delete a cookie from the server?
Send `Set-Cookie` with the same name, Domain and Path and either `Max-Age=0` or an `Expires` date in the past, e.g. `Set-Cookie: sid=; Path=/; Max-Age=0`.

### Q10. What are the `__Secure-` and `__Host-` prefixes?
Browser-enforced rules on cookie names. `__Secure-` cookies must have the Secure attribute and be set from HTTPS. `__Host-` cookies must be Secure, have `Path=/`, and no Domain attribute - they are locked to a single host and cannot be overwritten by subdomains.

## Advanced

### Q11. How would you securely store a session token in a web application?
In a cookie with `__Host-` prefix, `Secure`, `HttpOnly`, `SameSite=Lax` (or Strict), `Path=/`, short lifetime with server-side expiry. Regenerate the ID after login (prevent session fixation), invalidate on logout, use HTTPS everywhere with HSTS, and add CSRF tokens for state-changing requests if cross-site POSTs must be supported. Avoid localStorage for tokens because any XSS can read it.

### Q12. Explain how a CSRF attack exploits cookies and how to prevent it.
The attacker's page causes the victim's browser to send a request (e.g. auto-submitted form) to a site where the victim is logged in; the browser attaches the victim's cookies automatically, so the server thinks the request is legitimate. Prevention: SameSite=Lax/Strict cookies, synchronizer or double-submit CSRF tokens, verifying `Origin`/`Referer`, requiring re-authentication for sensitive actions.

### Q13. A user logs in successfully but the next request shows them logged out. What would you check?
- Was `Set-Cookie` actually returned and stored? (DevTools > Network and Application tabs, look for blocked-cookie warnings.)
- `Secure` cookie on an HTTP page, or `SameSite=None` without `Secure` - browser rejects it.
- Domain/Path mismatch (cookie set for `/api` but page is `/`; set on `api.example.com` host-only but request goes to `www`).
- Cross-site context (login in an iframe or a different site) blocked by SameSite or third-party cookie blocking.
- Load balancer without shared session store or sticky sessions; clock skew with `Expires`.

### Q14. Your API at api.example.com is called by a SPA on app.example.com via fetch, but cookies are not sent. Why?
They are same-site (same registrable domain) but cross-origin. `fetch` does not send cookies cross-origin by default - use `credentials: 'include'`. The server must reply with `Access-Control-Allow-Credentials: true` and a specific `Access-Control-Allow-Origin: https://app.example.com` (not `*`). The cookie must have a Domain covering `api.example.com` or be set by it.

### Q15. Why is having many large cookies on a domain a performance problem?
Every request to that domain, including images, CSS and JS, carries all matching cookies in the `Cookie` header. With 4 KB+ of cookies per request, uploads add latency on slow uplinks and may exceed server header limits (431 Request Header Fields Too Large). Fix: keep cookies small (store a session ID and keep data server-side), scope with Path/Domain, and serve static assets from a cookieless domain.
