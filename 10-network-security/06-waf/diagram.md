# WAF (Web Application Firewall) — Diagrams

## 1. WAF placement as a reverse proxy

```mermaid
flowchart LR
    U["Users and bots"] --> DNS["DNS points to WAF"]
    DNS --> NFW["Network firewall - L3 and L4"]
    NFW --> WAF["WAF reverse proxy - TLS termination, L7 rules"]
    WAF -->|"Allowed"| LB["Load balancer"]
    LB --> APP1["Web server 1"]
    LB --> APP2["Web server 2"]
    WAF -->|"Blocked 403 or 429"| X["Request dropped and logged"]
    WAF --> SIEM["Logs to SIEM"]
```

The network firewall filters by IP and port; the WAF inspects full HTTP content before it reaches the app.

## 2. Request inspection pipeline

```mermaid
flowchart TD
    A["Incoming HTTPS request"] --> B["Terminate TLS"]
    B --> C["Normalize and decode input"]
    C --> D{"IP reputation or geo block?"}
    D -- "Yes" --> BL["Block"]
    D -- "No" --> E{"Rate limit exceeded?"}
    E -- "Yes" --> RL["Return 429"]
    E -- "No" --> F{"Bot score suspicious?"}
    F -- "Yes" --> CH["JS challenge or CAPTCHA"]
    F -- "No" --> G["Run signature rules - OWASP CRS"]
    G --> H{"Anomaly score at or above threshold?"}
    H -- "Yes" --> BL
    H -- "No" --> I["Forward to origin"]
```

Cheap checks run first; expensive content inspection and scoring run last.

## 3. SQL injection blocked

```mermaid
sequenceDiagram
    participant A as Attacker
    participant W as WAF
    participant O as Origin app
    A->>W: GET /product?id=1 OR 1=1
    W->>W: Decode, match SQLi rule, score 5
    W-->>A: 403 Forbidden
    Note over O: Origin never sees the attack
    A->>W: GET /product?id=42
    W->>O: Forwarded clean request
    O-->>W: 200 OK
    W-->>A: 200 OK
```

Malicious input is stopped at the edge; normal traffic passes through transparently.
