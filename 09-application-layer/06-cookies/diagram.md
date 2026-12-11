# HTTP Cookies — Diagrams

## 1. Cookie lifecycle in a login session

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as WebServer
    B->>S: POST /login (username, password)
    S->>B: 200 OK with Set-Cookie sid=abc123 (Secure, HttpOnly, SameSite=Lax)
    Note over B: Cookie stored in cookie jar
    B->>S: GET /dashboard with Cookie sid=abc123
    S->>S: Look up session abc123
    S->>B: 200 OK personalised page
    B->>S: POST /logout with Cookie sid=abc123
    S->>B: Set-Cookie sid empty with Max-Age=0
    Note over B: Cookie deleted
```

The server sets the cookie once; the browser returns it automatically on every matching request.

## 2. Will the browser send this cookie?

```mermaid
flowchart TD
    A["Outgoing request"] --> B{"Domain matches (host-only or domain and subdomains)?"}
    B -->|"No"| N["Do not send"]
    B -->|"Yes"| C{"Path matches?"}
    C -->|"No"| N
    C -->|"Yes"| D{"Expired?"}
    D -->|"Yes"| N
    D -->|"No"| E{"Secure flag set and request is plain HTTP?"}
    E -->|"Yes"| N
    E -->|"No"| F{"Cross-site request?"}
    F -->|"No"| Y["Send in Cookie header"]
    F -->|"Yes"| G{"SameSite value"}
    G -->|"None (with Secure)"| Y
    G -->|"Lax and top-level GET navigation"| Y
    G -->|"Lax subrequest or POST"| N
    G -->|"Strict"| N
```

Domain, path, expiry, Secure and SameSite are all checked before a cookie is attached.

## 3. CSRF attack and SameSite protection

```mermaid
sequenceDiagram
    participant V as VictimBrowser
    participant E as EvilSite
    participant Bank as BankSite
    V->>Bank: Login - receives session cookie
    V->>E: Visits evil page
    E->>V: Page with hidden auto-submitting form to bank transfer
    V->>Bank: POST /transfer (cross-site)
    Note over V,Bank: SameSite=None - cookie attached, transfer succeeds
    Note over V,Bank: SameSite=Lax or Strict - cookie NOT attached, request rejected
```

## 4. Header anatomy

```text
Response:
Set-Cookie: __Host-sid=9f8e7d; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age=3600
            |---name=value---| |--------------- attributes (stay in browser) ------|

Next request:
Cookie: __Host-sid=9f8e7d; theme=dark
        |--- only name=value pairs, separated by "; " ---|
```
