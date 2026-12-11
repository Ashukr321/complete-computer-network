# HTTP vs HTTPS — Diagrams

## 1. Plain HTTP request

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server port 80
    C->>S: TCP SYN
    S-->>C: SYN-ACK
    C->>S: ACK
    C->>S: GET /index.html HTTP/1.1 (plaintext)
    S-->>C: HTTP/1.1 200 OK + HTML (plaintext)
```

Anyone on the path can read or modify the request and response.

## 2. HTTPS with TLS 1.3

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server port 443
    C->>S: TCP SYN
    S-->>C: SYN-ACK
    C->>S: ACK
    C->>S: ClientHello (versions, ciphers, key share, SNI)
    S-->>C: ServerHello (cipher, key share)
    S-->>C: Encrypted Certificate, CertificateVerify, Finished
    Note over C: Validate cert chain, hostname, expiry
    C->>S: Finished
    C->>S: Encrypted HTTP GET
    S-->>C: Encrypted HTTP 200 OK
```

TLS 1.3 completes in one round trip after TCP, then all HTTP data is encrypted.

## 3. Certificate chain of trust

```mermaid
flowchart BT
    LEAF["Server certificate (example.com)"] -->|"signed by"| INT["Intermediate CA"]
    INT -->|"signed by"| ROOT["Root CA (in browser/OS trust store)"]
```

The browser trusts the server because the chain ends at a root it already trusts.

## Protocol stacks compared

```text
      HTTP/1.1          HTTPS (HTTP/1.1, HTTP/2)        HTTP/3
   +-----------+        +-----------------+        +-----------------+
   |   HTTP    |        |  HTTP/1.1 or /2 |        |     HTTP/3      |
   +-----------+        +-----------------+        +-----------------+
   |           |        |     TLS 1.2/1.3 |        |  QUIC (+TLS 1.3)|
   |    TCP    |        +-----------------+        +-----------------+
   |  port 80  |        |   TCP port 443  |        |   UDP port 443  |
   +-----------+        +-----------------+        +-----------------+
   |    IP     |        |       IP        |        |       IP        |
   +-----------+        +-----------------+        +-----------------+
```
