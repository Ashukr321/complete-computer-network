# SSL vs TLS — Diagrams

## 1. TLS 1.2 full handshake (ECDHE) - 2 RTT

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: ClientHello (versions, random, cipher suites, SNI)
    S->>C: ServerHello (chosen suite, random)
    S->>C: Certificate
    S->>C: ServerKeyExchange (signed ECDHE params)
    S->>C: ServerHelloDone
    C->>S: ClientKeyExchange (client ECDHE public key)
    C->>S: ChangeCipherSpec
    C->>S: Finished (encrypted)
    S->>C: ChangeCipherSpec
    S->>C: Finished (encrypted)
    C->>S: Application Data (HTTP request)
    S->>C: Application Data (HTTP response)
```

Two full round trips are needed before the client can send application data; the certificate travels in clear text.

## 2. TLS 1.3 handshake - 1 RTT

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: ClientHello (supported_versions, key_share, sig algs, SNI)
    S->>C: ServerHello (key_share)
    Note over C,S: Handshake keys derived - rest is encrypted
    S->>C: EncryptedExtensions
    S->>C: Certificate
    S->>C: CertificateVerify
    S->>C: Finished
    C->>S: Finished
    C->>S: Application Data
    S->>C: Application Data
```

The client guesses the key exchange group and sends its key share up front, saving a full round trip.

## 3. Evolution timeline

```mermaid
flowchart LR
    A["SSL 2.0 (1995) prohibited"] --> B["SSL 3.0 (1996) POODLE"]
    B --> C["TLS 1.0 (1999) RFC 2246"]
    C --> D["TLS 1.1 (2006) RFC 4346"]
    D --> E["TLS 1.2 (2008) RFC 5246"]
    E --> F["TLS 1.3 (2018) RFC 8446"]
```

Everything before TLS 1.2 is deprecated.

## 4. Where TLS sits and the record format

```text
+---------------------------------------+
| Application (HTTP, SMTP, IMAP, ...)   |
+---------------------------------------+
| TLS  [Handshake | Alert | CCS | App]  |
|      [        Record protocol      ]  |
+---------------------------------------+
| TCP                                   |
+---------------------------------------+
| IP                                    |
+---------------------------------------+

TLS record:
+--------------+-----------+-----------+------------------------------+
| Content type | Version   | Length    | Protected payload            |
| 1 byte       | 2 bytes   | 2 bytes   | (encrypted data + auth tag)  |
| 22/23/21/20  | 0x0303    | <= 16 KB+ |                              |
+--------------+-----------+-----------+------------------------------+
```
