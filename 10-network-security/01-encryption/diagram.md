# Encryption — Diagrams

## 1. Symmetric vs asymmetric encryption

```mermaid
flowchart LR
    subgraph SYM["Symmetric"]
        P1["Plaintext"] -->|"Encrypt with shared key K"| C1["Ciphertext"]
        C1 -->|"Decrypt with same key K"| P1b["Plaintext"]
    end
    subgraph ASYM["Asymmetric"]
        P2["Plaintext"] -->|"Encrypt with Bob public key"| C2["Ciphertext"]
        C2 -->|"Decrypt with Bob private key"| P2b["Plaintext"]
    end
```

Symmetric uses one shared secret; asymmetric uses a public/private key pair.

## 2. Diffie-Hellman key exchange (ECDHE in TLS 1.3)

```mermaid
sequenceDiagram
    participant A as Client
    participant B as Server
    Note over A: Generate ephemeral private a, public A = a times G
    Note over B: Generate ephemeral private b, public B = b times G
    A->>B: ClientHello with key share A
    B->>A: ServerHello with key share B, plus certificate and signature
    Note over A: Shared secret = a times B
    Note over B: Shared secret = b times A
    Note over A,B: Same secret, never sent on the wire - derive AES-GCM keys via HKDF
    A->>B: Application data encrypted with AES-GCM
```

An eavesdropper sees only the public values; ephemeral keys provide forward secrecy.

## 3. Digital signature create and verify

```mermaid
flowchart LR
    M["Message"] --> H1["SHA-256 hash"]
    H1 --> S["Sign with sender private key"]
    S --> SIG["Signature"]
    M --> SEND["Send message plus signature"]
    SIG --> SEND
    SEND --> H2["Receiver hashes message"]
    SEND --> V["Verify signature with sender public key"]
    H2 --> V
    V --> R{"Hashes match?"}
    R -- "Yes" --> OK["Authentic and unmodified"]
    R -- "No" --> BAD["Reject"]
```

Signatures give integrity and authenticity, not confidentiality.

```text
Hybrid encryption in TLS:

 [ Asymmetric: ECDHE + certificate signature ]  --> establishes session keys (once)
                    |
                    v
 [ Symmetric: AES-GCM / ChaCha20-Poly1305 ]     --> encrypts all application data

AES-GCM record:  | nonce (12 B) | ciphertext (same length as plaintext) | auth tag (16 B) |

ECB vs CBC:
 ECB: P1 -> E(K) -> C1     P2 -> E(K) -> C2     (same P gives same C: leaks patterns)
 CBC: P1 xor IV -> E(K) -> C1,  P2 xor C1 -> E(K) -> C2   (chained, random IV)
```
