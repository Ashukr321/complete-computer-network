# WAF (Web Application Firewall) — Interview Questions & Answers

## Basic

### Q1. What is a WAF?
A Layer 7 security control, usually a reverse proxy, that inspects HTTP/HTTPS requests and responses to a web application and blocks attacks such as SQL injection, XSS, path traversal and malicious bots, based on rules, signatures and behavior.

### Q2. How is a WAF different from a traditional network firewall?
A network firewall works at L3/L4 (source/destination IP, port, protocol, connection state). A WAF works at L7: it parses URLs, headers, cookies and bodies. A network firewall would allow all TCP 443 traffic, including a SQLi payload; the WAF can see and block that payload.

### Q3. What are the deployment options for a WAF?
- **Network-based**: hardware/virtual appliance on-prem (F5 Advanced WAF, FortiWeb).
- **Host-based**: module in the web server (ModSecurity for Nginx/Apache).
- **Cloud-based**: managed edge service (Cloudflare WAF, AWS WAF, Akamai, Azure WAF).
Typically inline as a reverse proxy; can also run out-of-band in detection mode.

### Q4. Blocklist vs allowlist WAF?
Blocklist (negative model) denies known-bad patterns — easy but misses new attacks. Allowlist (positive model) only permits known-good requests (allowed URLs, methods, parameter types, schemas) — stronger but harder to maintain. Most WAFs combine both.

### Q5. Name OWASP Top 10 attacks a WAF can help stop.
SQL injection and other injection (A03), XSS (now part of A03), security misconfiguration probes (A05), known vulnerable component exploits via virtual patching (A06), credential stuffing (A07), SSRF patterns (A10), and forced browsing to admin paths (A01).

## Intermediate

### Q6. What is virtual patching?
Adding a WAF rule that blocks exploitation of a known vulnerability before the application code is fixed — e.g. blocking `${jndi:` patterns for Log4Shell (CVE-2021-44228). It buys time but is not a replacement for patching.

### Q7. What is OWASP CRS and how does anomaly scoring work?
The OWASP Core Rule Set is a generic, open-source set of attack-detection rules for ModSecurity-compatible engines. In anomaly scoring mode, each matching rule adds to an inbound score (critical = 5); the request is blocked only when the total reaches the threshold (default 5). Paranoia levels 1–4 trade more coverage for more false positives.

### Q8. How does a WAF do rate limiting and bot protection?
Rate limiting counts requests per key (IP, session, API key, path) in a time window and returns 429 or a challenge when exceeded. Bot protection uses IP reputation, header and TLS (JA3/JA4) fingerprints, JS challenges, CAPTCHA, behavioral analysis, and verifies good bots (e.g. reverse DNS for Googlebot).

### Q9. What are false positives and how do you handle them?
Legitimate requests flagged as attacks, e.g. a CMS post with SQL code or rich HTML. Handle by: start in detection/log-only mode, review logs, create narrow exclusions (specific rule on specific parameter/path), lower paranoia level, and use allowlists for trusted internal tools — never disable the WAF globally.

### Q10. Why must a WAF terminate TLS and what are the implications?
Encrypted payloads cannot be inspected, so the WAF must decrypt HTTPS using the site's certificate/private key (or be the TLS endpoint). Implications: key management, the WAF sees sensitive data (passwords, PII — must be compliant and logs masked), added latency, and re-encryption to the origin for end-to-end security.

## Advanced

### Q11. Attackers bypass your Cloudflare WAF and hit the origin directly. How?
They discovered the origin IP (old DNS records, subdomains not proxied, email headers, SSL certificate search, Shodan). Fix: allow inbound 80/443 on the origin only from the WAF provider's IP ranges, use authenticated origin pulls (mTLS) or a tunnel (Cloudflare Tunnel), rotate the origin IP, and ensure no subdomain exposes it.

### Q12. Design WAF protection for a public REST API with a mobile app.
- Positive model: validate requests against the OpenAPI schema (methods, paths, JSON types, sizes).
- CRS managed rules for injection, tuned for JSON bodies.
- Rate limits per API key/token and per IP; stricter on `/login`, `/otp`.
- Bot/abuse: device attestation or token, block unknown user agents on sensitive endpoints.
- Block large bodies, unexpected content types; log to SIEM; detect-mode for new rules.

### Q13. How can attackers evade a WAF, and how do modern WAFs counter it?
Evasion: URL/double encoding, Unicode, case changes, SQL comments (`UN/**/ION`), HTTP parameter pollution, chunked encoding, unusual content types (JSON/XML not parsed), oversize bodies beyond the inspection limit. Counter: full normalization/decoding, multi-parser support, body size enforcement (block if too large), semantic detection (libinjection), ML/behavioral models.

### Q14. WAF suddenly blocks 20% of checkout requests after a rule update. What do you do?
Immediately switch the new rule/group to count (log-only) mode to restore business. Pull logs for blocked requests, identify the rule ID and parameter matching (e.g. an address field with apostrophes). Add a scoped exclusion, test in staging with real traffic samples, then re-enable blocking. Add canary/staged rollout for future rule updates.

### Q15. WAF vs RASP vs secure coding?
WAF sits outside the app and sees only HTTP traffic — fast to deploy but context-blind. **RASP** (Runtime Application Self-Protection) runs inside the app runtime and sees the actual SQL query or file path, so it has fewer false positives but adds runtime overhead. Secure coding (parameterized queries, output encoding) fixes the root cause. Use all three as defense in depth.
