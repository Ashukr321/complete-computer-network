# SSL/TLS Certificate — Diagrams

## 1. Chain of trust

```mermaid
flowchart TD
    TS["Browser or OS trust store"] -->|"contains"| ROOT["Root CA certificate (self-signed, offline)"]
    ROOT -->|"signs"| INT["Intermediate CA certificate"]
    INT -->|"signs"| LEAF["Leaf certificate for www.example.com"]
    LEAF -->|"presented by"| SRV["Web server (sends leaf plus intermediate)"]
```

Trust flows from a root already installed on the device down to the server's leaf certificate.

## 2. Browser validation steps

```mermaid
flowchart TD
    A["Receive certificate chain in TLS handshake"] --> B{"Chain builds to trusted root?"}
    B -- "No" --> F["Error - untrusted issuer"]
    B -- "Yes" --> C{"All signatures valid?"}
    C -- "No" --> F
    C -- "Yes" --> D{"Within validity dates?"}
    D -- "No" --> F2["Error - certificate expired"]
    D -- "Yes" --> E{"Hostname matches SAN?"}
    E -- "No" --> F3["Error - name mismatch"]
    E -- "Yes" --> G{"Revoked per CRL, OCSP or stapled response?"}
    G -- "Yes" --> F4["Error - revoked"]
    G -- "No" --> H{"Server proves private key in handshake?"}
    H -- "No" --> F
    H -- "Yes" --> OK["Padlock - connection trusted"]
```

Every check must pass; any failure stops the connection with a certificate error.

## 3. Issuance with ACME (Let's Encrypt)

```mermaid
sequenceDiagram
    participant C as ACME client (certbot)
    participant L as LetsEncrypt CA
    participant W as Your web server
    C->>L: New order for example.com
    L-->>C: HTTP-01 challenge with token
    C->>W: Place token at /.well-known/acme-challenge/token
    C->>L: Ready, please validate
    L->>W: GET http example.com/.well-known/acme-challenge/token
    W-->>L: Token plus account key thumbprint
    C->>L: Finalize with CSR (public key)
    L-->>C: Signed certificate and chain (90 days)
    Note over C: Auto-renew around day 60
```

Domain control is proven automatically, then the CSR is signed.

## 4. OCSP stapling

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Server
    participant O as CA OCSP responder
    S->>O: Periodically request status of my certificate
    O-->>S: Signed response - good, valid for some days
    B->>S: ClientHello with status_request
    S-->>B: Certificate plus stapled OCSP response
    Note over B: Verifies CA signature on response - no extra round trip to CA
```

Stapling removes the client's OCSP lookup, improving speed and privacy.

```text
X.509 certificate structure:
+-----------------------------------------------------------+
| tbsCertificate                                            |
|   Version (v3) | Serial Number | Signature Algorithm      |
|   Issuer: CN=R11, O=Let's Encrypt, C=US                   |
|   Validity: Not Before ... Not After ...                  |
|   Subject: CN=www.example.com                             |
|   Subject Public Key Info: ECDSA P-256 public key         |
|   Extensions: SAN, Key Usage, EKU, Basic Constraints,     |
|               AIA (OCSP, CA Issuers), CRL DP, SCTs        |
+-----------------------------------------------------------+
| signatureAlgorithm: ecdsa-with-SHA256                     |
| signatureValue: CA signature over tbsCertificate          |
+-----------------------------------------------------------+
```
