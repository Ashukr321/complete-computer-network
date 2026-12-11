# WAF (Web Application Firewall)

> Network Security · Topic 6

## Definition

A **Web Application Firewall (WAF)** is a security control that inspects **HTTP/HTTPS traffic at Layer 7** between clients and a web application or API, and blocks, logs or challenges requests that match attack patterns. Unlike a network firewall that filters on IPs, ports and protocols, a WAF understands HTTP methods, URLs, headers, cookies, query strings and bodies (JSON, XML, form data), so it can stop application attacks such as **SQL injection** and **cross-site scripting (XSS)**. A WAF is usually deployed as a **reverse proxy** in front of the application.

## How it works

1. Client sends an HTTPS request to the site's public address (which points at the WAF).
2. WAF **terminates TLS** (it holds the certificate) so it can see plaintext HTTP.
3. Request is **normalized/decoded** (URL decoding, Unicode, base64, HTML entities, case) to defeat evasion.
4. Rules are evaluated:
   - IP reputation / geo-blocking, rate limits, bot signals
   - Signature rules (regex/patterns for SQLi, XSS, path traversal, RCE)
   - Anomaly scoring (each match adds points; block if total ≥ threshold)
   - Positive-security rules (schema validation, allowed methods/params)
5. Action: **allow**, **block** (e.g. 403), **challenge** (CAPTCHA/JS challenge), **rate-limit** (429), or **log/count**.
6. Allowed requests are forwarded to the origin (often re-encrypted). Responses can also be inspected for data leakage (stack traces, card numbers).
7. Logs go to a SIEM for monitoring and rule tuning.

## Key concepts / types

### WAF vs network firewall vs IPS

| Feature | Network firewall (L3/L4) | NGFW / IPS | WAF (L7) |
|---|---|---|---|
| Inspects | IP, port, protocol, TCP state | Packets + signatures, app ID | Full HTTP request/response |
| Protects | Network perimeter | Many protocols | Web apps and APIs |
| Example rule | Allow TCP 443 from any | Block known exploit signature | Block `' OR 1=1--` in `id` parameter |
| Understands sessions/cookies | No | Limited | Yes |
| TLS | Usually passes through | Optional decryption | Terminates TLS |

A WAF does not replace a network firewall; they are layers of defense in depth.

### Deployment models

| Model | Description | Pros | Cons |
|---|---|---|---|
| Network-based (appliance) | Hardware/virtual appliance in the data center | Low latency, full control | Expensive, maintenance |
| Host-based (embedded) | Module inside the web server, e.g. ModSecurity in Apache/Nginx | Cheap, highly customizable | Uses server resources, per-host management |
| Cloud-based (WAF as a service) | DNS points to provider's edge, e.g. Cloudflare, AWS WAF, Akamai, Azure Front Door WAF | Easy, scales, DDoS absorption, managed rules | Third party sees traffic, less control, origin must be locked down |

Modes: **reverse proxy** (inline, most common), **transparent bridge**, or **out-of-band/monitoring** (copy of traffic, detect only).

### Security models

| Model | Idea | Pros | Cons |
|---|---|---|---|
| **Negative (blocklist)** | Block known bad patterns (signatures) | Easy to deploy, protects quickly | Misses new/obfuscated attacks |
| **Positive (allowlist)** | Allow only known-good requests (methods, params, types, lengths, API schema) | Strong, stops zero-days | Hard to build and maintain, breaks on app changes |
| Hybrid | Allowlist for critical APIs + blocklist globally | Balanced | More tuning |

### OWASP Top 10 threats a WAF helps mitigate

| Threat (OWASP Top 10 2021 category) | WAF technique |
|---|---|
| SQL injection (A03 Injection) | Detect SQL keywords/metacharacters in params, libinjection |
| Cross-site scripting (A03 Injection) | Detect `<script>`, event handlers, `javascript:` in input |
| Command injection, LFI/RFI, path traversal (`../`) | Signature rules |
| Broken access control (A01) | Block access to admin paths, forced browsing |
| Security misconfiguration (A05) | Block scanners, hide error pages, header rules |
| Vulnerable components (A06) | **Virtual patching** — block exploit for e.g. Log4Shell `${jndi:` before code is patched |
| SSRF (A10) | Block internal IPs/metadata URL `169.254.169.254` in params |
| Auth failures (A07) | Rate-limit login, credential-stuffing detection |

Note: a WAF reduces risk but does not fix the vulnerable code (business-logic flaws and IDOR are largely invisible to it).

### Rate limiting and bot protection

- Limit requests per IP/key/session per time window (e.g. 100 req/min on `/login`), return `429 Too Many Requests`.
- Bot management: user-agent and header fingerprinting, TLS fingerprint (JA3/JA4), JS challenges, CAPTCHAs, behavior scoring, known-good bot allowlist (verified Googlebot).
- Helps against credential stuffing, scraping, inventory hoarding and Layer 7 DDoS (HTTP floods).

### ModSecurity and OWASP CRS

- **ModSecurity**: open-source WAF engine (Apache, Nginx, IIS; v3 = libmodsecurity), uses **SecRule** language. Now maintained by the OWASP project.
- **OWASP Core Rule Set (CRS)**: generic attack rules for ModSecurity-compatible engines (also used by Coraza, AWS/Azure/GCP managed rule sets).
  - **Anomaly scoring mode**: matches add scores; block when inbound score ≥ threshold (default 5).
  - **Paranoia levels 1–4**: higher = more rules, more detection, more false positives.

```apache
SecRuleEngine On
SecRule ARGS "@detectSQLi" "id:1001,phase:2,deny,status:403,log,msg:'SQLi detected'"
```

### False positives and false negatives

- **False positive**: legitimate request blocked (e.g. a blog post containing `SELECT ... FROM`, or a password with `'`). Hurts users and revenue.
- **False negative**: attack passes (obfuscated payload, JSON body not parsed).
- Tuning workflow: deploy in **detection/count mode** → review logs → add exclusions per path/parameter → switch to blocking → monitor continuously.

## Real-world example

An e-commerce site puts **Cloudflare WAF** in front of its origin: DNS points to Cloudflare, managed rules (including OWASP CRS-based rules) block SQLi on `/search?q=`, a rate-limit rule allows 5 login attempts per minute per IP, bot management challenges scrapers, and the origin firewall only accepts traffic from Cloudflare IP ranges. On AWS, the same is done with **AWS WAF** attached to CloudFront/ALB/API Gateway using Web ACLs, AWS Managed Rules (Core rule set, SQLi, Known bad inputs) and rate-based rules.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Blocks common web attacks without code changes | False positives need constant tuning |
| Virtual patching buys time for zero-days | Can be bypassed by encoding tricks or unparsed content types |
| Rate limiting and bot protection | Adds latency and cost |
| Central logging/visibility, helps PCI DSS compliance (req. 6.4) | TLS termination means the WAF sees sensitive data |
| Cloud WAF absorbs L7 DDoS | Does not fix logic flaws; false sense of security |

## Key points to remember

- WAF = Layer 7 HTTP-aware firewall, usually a reverse proxy that terminates TLS.
- Network firewall = L3/L4 (IP/port); WAF = L7 (URL, headers, body). Use both.
- Deployment: network/appliance, host/embedded (ModSecurity), cloud (Cloudflare, AWS WAF, Akamai).
- Negative model = blocklist signatures; positive model = allowlist of known-good.
- Mitigates SQLi, XSS, path traversal, RCE, SSRF patterns; virtual patching (Log4Shell).
- Rate limiting returns 429; bot management uses fingerprints and challenges.
- ModSecurity engine + OWASP CRS rules; anomaly scoring; paranoia levels 1–4.
- Start in detection mode, tune false positives, then block.
- Lock the origin so attackers cannot bypass the WAF by hitting the origin IP directly.
- References: [OWASP – Web Application Firewall](https://owasp.org/www-community/Web_Application_Firewall), [OWASP Top 10](https://owasp.org/www-project-top-ten/), [Wikipedia – Web application firewall](https://en.wikipedia.org/wiki/Web_application_firewall).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
