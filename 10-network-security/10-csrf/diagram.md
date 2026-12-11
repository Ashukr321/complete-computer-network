# CSRF (Cross-Site Request Forgery) — Diagrams

## 1. CSRF attack flow

```mermaid
sequenceDiagram
    participant V as Victim browser
    participant B as bank.example
    participant E as evil.example
    V->>B: POST /login (credentials)
    B-->>V: 200 OK, Set-Cookie sid=abc123
    V->>E: GET / (victim visits attacker page)
    E-->>V: HTML with hidden auto-submit form
    V->>B: POST /transfer to=attacker amount=5000 (Cookie sid=abc123 auto-attached)
    B->>B: Session valid, transfer executed
    B-->>V: 200 OK (attacker cannot read this)
```

The browser attaches the bank cookie automatically, so the forged request looks legitimate.

## 2. Synchronizer token defense

```mermaid
sequenceDiagram
    participant V as Victim browser
    participant B as bank.example
    participant E as evil.example
    V->>B: GET /transfer-form
    B-->>V: Form with hidden csrf_token=R4nd0m (stored in session)
    V->>B: POST /transfer with csrf_token=R4nd0m
    B-->>V: Token matches, 200 OK
    V->>E: Visit attacker page
    E-->>V: Forged form without valid token
    V->>B: POST /transfer (cookie sent, token missing)
    B-->>V: 403 Forbidden
```

The attacker cannot read the token because of the Same-Origin Policy, so forged requests fail.

## 3. Server-side decision flow

```mermaid
flowchart TD
    A["Incoming request"] --> B{"Safe method GET HEAD OPTIONS?"}
    B -- "Yes" --> OK["Process (no side effects allowed)"]
    B -- "No" --> C{"Origin or Referer in allowlist?"}
    C -- "No" --> R["Reject 403"]
    C -- "Yes" --> D{"CSRF token valid?"}
    D -- "No" --> R
    D -- "Yes" --> OK2["Process state change"]
```

Layered checks: safe methods, origin verification, then token validation.

```text
Forged request as seen by bank.example:

POST /transfer HTTP/1.1
Host: bank.example
Origin: https://evil.example        <-- mismatched origin (detectable)
Cookie: sid=abc123                  <-- auto-attached ambient credential
Content-Type: application/x-www-form-urlencoded

to=attacker-account&amount=5000     <-- no csrf_token field
```
