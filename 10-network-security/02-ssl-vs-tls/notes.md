# SSL vs TLS

> Network Security · Topic 2

## Definition

- **SSL (Secure Sockets Layer)** is the original protocol designed by Netscape in the mid-1990s to secure communication between a client and a server over TCP. All versions of SSL are now **deprecated and insecure**.
- **TLS (Transport Layer Security)** is the IETF-standardized successor of SSL. It provides **confidentiality** (encryption), **integrity** (MAC / AEAD), and **authentication** (X.509 certificates) for application protocols such as HTTPS (TCP 443), SMTPS, IMAPS, LDAPS, etc.

People still say "SSL certificate" or "SSL", but in practice every modern secure connection uses **TLS 1.2 or TLS 1.3**.

## History / versions

| Version | Year | Defined by | Status |
|---|---|---|---|
| SSL 1.0 | ~1994 | Netscape | Never released (serious flaws) |
| SSL 2.0 | 1995 | Netscape | Prohibited by RFC 6176 (2011) |
| SSL 3.0 | 1996 | Netscape (later RFC 6101) | Deprecated by RFC 7568 (2015) after POODLE |
| TLS 1.0 | 1999 | RFC 2246 | Deprecated by RFC 8996 (2021) |
| TLS 1.1 | 2006 | RFC 4346 | Deprecated by RFC 8996 (2021) |
| TLS 1.2 | 2008 | RFC 5246 | In use, still acceptable with strong cipher suites |
| TLS 1.3 | 2018 | RFC 8446 | Current, recommended |

## How it works (TLS in general)

TLS sits between the transport layer (TCP) and the application layer. It has two main sub-protocols:

1. **Handshake protocol** - negotiates version and cipher suite, authenticates the server (and optionally client) with certificates, and establishes shared keys.
2. **Record protocol** - takes application data, fragments it (max 2^14 = 16,384 bytes per record), optionally compresses (removed in 1.3), protects it (MAC + encrypt, or AEAD), and adds a 5-byte record header.

Other sub-protocols: **Alert** (warnings / fatal errors, e.g. `bad_certificate`) and **ChangeCipherSpec** (TLS 1.2 and earlier; kept only for middlebox compatibility in 1.3).

### TLS 1.2 handshake (full, ECDHE) - 2 RTT

1. **ClientHello**: max version, client random, session ID, supported cipher suites, extensions (SNI, supported groups, ALPN).
2. **ServerHello**: chosen version and cipher suite, server random.
3. **Certificate**: server's X.509 chain.
4. **ServerKeyExchange**: ECDHE public value signed with server's private key.
5. **ServerHelloDone**.
6. **ClientKeyExchange**: client's ECDHE public value (or, with RSA key exchange, the pre-master secret encrypted with the server's RSA key - no forward secrecy).
7. **ChangeCipherSpec + Finished** (client), then **ChangeCipherSpec + Finished** (server). Finished contains a hash of the whole handshake to detect tampering.
8. Application data flows. Total: **2 round trips** before data.

### TLS 1.3 handshake - 1 RTT

1. **ClientHello** includes a **key_share** (client's ECDHE public key, guessing the group, e.g. X25519) plus supported versions and signature algorithms.
2. **ServerHello** returns the server's key_share. Both sides now compute the handshake secret - everything after this is **encrypted**.
3. Server sends **EncryptedExtensions, Certificate, CertificateVerify, Finished** (encrypted).
4. Client sends **Finished** and can immediately send application data. Total: **1 RTT**.
5. **0-RTT (early data)** possible on resumption using a PSK - fast, but vulnerable to **replay**, so only for idempotent requests.

## Key concepts / types

### Cipher suites

TLS 1.2 cipher suite names encode four things:

```
TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256
    |     |        |           |
    |     |        |           +-- PRF / hash
    |     |        +-------------- bulk cipher + mode (AEAD)
    |     +----------------------- authentication (server cert type)
    +----------------------------- key exchange
```

TLS 1.3 suites only name the AEAD and hash because key exchange (always (EC)DHE or PSK) and signature are negotiated separately. Only five are defined:

| TLS 1.3 cipher suite |
|---|
| TLS_AES_128_GCM_SHA256 |
| TLS_AES_256_GCM_SHA384 |
| TLS_CHACHA20_POLY1305_SHA256 |
| TLS_AES_128_CCM_SHA256 |
| TLS_AES_128_CCM_8_SHA256 |

### TLS 1.2 vs TLS 1.3

| Feature | TLS 1.2 | TLS 1.3 |
|---|---|---|
| Handshake RTT | 2 RTT (1 RTT on resumption) | 1 RTT (0-RTT on resumption) |
| Key exchange | RSA, DH, ECDH, DHE, ECDHE | Only (EC)DHE and PSK - forward secrecy mandatory |
| Ciphers | Many, including CBC, RC4, 3DES | Only AEAD (AES-GCM, ChaCha20-Poly1305, AES-CCM) |
| Handshake encryption | Certificate sent in clear | Everything after ServerHello encrypted (certificate hidden) |
| Compression | Allowed (CRIME attack) | Removed |
| Renegotiation | Supported | Removed (replaced by key update) |
| Hash for PRF | Suite-specified PRF | HKDF |
| Version negotiation | Version field | `supported_versions` extension (legacy field fixed at 0x0303) |
| Cipher suite list | Hundreds | 5 |

### SSL vs TLS (overall)

| Aspect | SSL (2.0/3.0) | TLS (1.2/1.3) |
|---|---|---|
| Developer | Netscape | IETF |
| MAC | Older MAC construction (SSL 3.0) | HMAC / AEAD |
| Key derivation | Ad hoc MD5/SHA-1 mix | PRF (1.2) / HKDF (1.3) |
| Alerts | Fewer alert types | More detailed alert messages |
| Known attacks | POODLE, DROWN (SSLv2), weak ciphers | 1.3 has no known practical protocol breaks |
| Status | Prohibited / deprecated | 1.2 acceptable, 1.3 recommended |

### Why SSL is deprecated

- **SSL 2.0**: no handshake protection (downgrade attacks), weak MAC, same key for MAC and encryption, DROWN attack.
- **SSL 3.0**: **POODLE** (2014) - CBC padding oracle; RC4 alternative is also broken.
- TLS 1.0/1.1: BEAST (CBC IV issue in 1.0), reliance on MD5/SHA-1, no AEAD.

### Record header (5 bytes)

| Field | Size | Example |
|---|---|---|
| Content type | 1 byte | 22 = handshake, 23 = application data, 21 = alert, 20 = change_cipher_spec |
| Version | 2 bytes | 0x0303 (TLS 1.2; also used by TLS 1.3 records) |
| Length | 2 bytes | up to 2^14 + expansion |

## Real-world example

Opening `https://example.com`: TCP handshake to port 443, then ClientHello with SNI `example.com` and ALPN `h2`. Server replies with TLS 1.3 ServerHello (X25519 key share), encrypted certificate for `example.com`, signature and Finished. Browser validates the chain to a trusted root CA, checks hostname and validity, sends Finished and the first HTTP/2 request - all within 1 RTT after TCP. Test with:

```
openssl s_client -connect example.com:443 -tls1_3
curl -v https://example.com
```

## Advantages / Disadvantages of TLS 1.3

| Advantages | Disadvantages |
|---|---|
| Faster (1-RTT, 0-RTT) | 0-RTT data is replayable |
| Forward secrecy always | Passive decryption by middleboxes with static RSA key no longer possible (some enterprises complain) |
| Smaller, safer cipher list | Older clients / devices may not support it |
| Encrypted certificate | SNI still visible unless ECH (Encrypted Client Hello) is used |

## Key points to remember

- SSL = Netscape, all versions deprecated. TLS = IETF successor. "SSL certificate" is just an X.509 certificate used by TLS.
- TLS 1.2 = RFC 5246, TLS 1.3 = RFC 8446; TLS 1.0/1.1 deprecated by RFC 8996; SSL 3.0 deprecated by RFC 7568 (POODLE).
- TLS 1.2 handshake: 2 RTT; TLS 1.3: 1 RTT, 0-RTT resumption (replay risk).
- TLS 1.3 removed RSA key exchange, CBC, RC4, SHA-1, compression, renegotiation; only AEAD ciphers; forward secrecy mandatory.
- Sub-protocols: handshake, record, alert, change cipher spec.
- Record max plaintext 16 KB; header 5 bytes (type, version, length).
- Asymmetric crypto for authentication and key exchange, symmetric crypto (AES/ChaCha20) for bulk data.
- SNI tells the server which hostname is requested (for virtual hosting); ALPN negotiates HTTP/2 or HTTP/1.1.
- Reference: [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446), [RFC 5246](https://www.rfc-editor.org/rfc/rfc5246).

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
