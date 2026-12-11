# SSL vs TLS — Interview Questions & Answers

## Basic

### Q1. What is the difference between SSL and TLS?
TLS is the IETF-standardized successor of Netscape's SSL. TLS 1.0 was essentially SSL 3.1 with improvements (HMAC, better key derivation, more alerts). All SSL versions are deprecated; today "SSL" usually means TLS 1.2 or 1.3.

### Q2. What security services does TLS provide?
- **Confidentiality**: symmetric encryption (AES-GCM, ChaCha20).
- **Integrity**: MAC / AEAD tag on every record.
- **Authentication**: server (and optionally client) authenticated via X.509 certificates.
- With (EC)DHE: **forward secrecy**.

### Q3. Which TLS versions should be enabled today?
Only **TLS 1.2 and TLS 1.3**. TLS 1.0/1.1 are deprecated (RFC 8996), SSL 3.0 is deprecated (RFC 7568), SSL 2.0 is prohibited (RFC 6176).

### Q4. What is a cipher suite?
A named combination of algorithms used for a session. In TLS 1.2, e.g. `TLS_ECDHE_RSA_WITH_AES_128_GCM_SHA256` = ECDHE key exchange, RSA authentication, AES-128-GCM encryption, SHA-256 PRF. In TLS 1.3, suites only specify the AEAD and hash (e.g. `TLS_AES_128_GCM_SHA256`).

### Q5. Why does TLS use both asymmetric and symmetric cryptography?
Asymmetric crypto (RSA/ECDSA signatures, ECDHE) is slow but solves authentication and key agreement without a pre-shared secret. Symmetric crypto is fast and is used for the bulk data once a shared key exists.

## Intermediate

### Q6. Explain the TLS 1.2 handshake.
ClientHello -> ServerHello, Certificate, ServerKeyExchange, ServerHelloDone -> ClientKeyExchange, ChangeCipherSpec, Finished -> ChangeCipherSpec, Finished. Both sides derive the master secret from the pre-master secret and the two randoms. Takes 2 RTT.

### Q7. What improvements does TLS 1.3 bring?
- 1-RTT handshake, 0-RTT resumption.
- Mandatory forward secrecy (no static RSA key exchange).
- Only AEAD ciphers; removed CBC, RC4, 3DES, MD5, SHA-1, compression, renegotiation.
- Handshake encrypted after ServerHello (certificate hidden).
- Simplified cipher suites (5) and HKDF-based key schedule.

### Q8. What is forward secrecy and why does it matter?
Each session uses ephemeral DH keys that are discarded afterwards. If the server's long-term private key is stolen later, past recorded sessions cannot be decrypted. With static RSA key exchange (TLS 1.2 and earlier), stealing the key decrypts all recorded traffic.

### Q9. What is the TLS record protocol?
It splits data into records (max 16 KB plaintext), protects each with AEAD (or MAC-then-encrypt in older versions), and prefixes a 5-byte header: content type (handshake 22, application data 23, alert 21, CCS 20), version, and length.

### Q10. What are SNI and ALPN?
- **SNI (Server Name Indication)**: ClientHello extension carrying the hostname so one IP can host many HTTPS sites with different certificates. Visible in clear unless ECH is used.
- **ALPN**: negotiates the application protocol (e.g. `h2`, `http/1.1`) during the handshake, avoiding an extra round trip.

## Advanced

### Q11. What is 0-RTT in TLS 1.3 and what is the risk?
On resumption, the client can send application data in its first flight using a pre-shared key from a previous session. Risk: an attacker can **replay** that early data, and it lacks forward secrecy for that data. Servers should accept 0-RTT only for idempotent requests (e.g. GET) or implement anti-replay mechanisms.

### Q12. Explain the POODLE attack and why it killed SSL 3.0.
POODLE (2014) exploits the fact that SSL 3.0 CBC padding is not fully covered by the MAC and is not deterministic. An attacker who can force a downgrade to SSL 3.0 and inject requests (e.g. via JavaScript) can decrypt bytes (like cookies) one at a time using the server as a padding oracle. Fix: disable SSL 3.0 entirely (and use `TLS_FALLBACK_SCSV` against downgrades).

### Q13. A client gets "handshake failure" connecting to a server. How do you debug?
- Run `openssl s_client -connect host:443 -servername host` with `-tls1_2` / `-tls1_3` to test versions.
- Check for no overlapping cipher suites or protocol versions (e.g. old client with TLS 1.0 only).
- Check certificate issues: expired, hostname mismatch, missing intermediate chain, untrusted CA.
- Check SNI is sent (wrong default certificate otherwise).
- Inspect with Wireshark: look at the Alert message code (e.g. 40 handshake_failure, 42 bad_certificate, 70 protocol_version).

### Q14. How would you configure TLS on a production web server?
- Enable TLS 1.2 and 1.3 only.
- TLS 1.2 suites: ECDHE with AES-GCM or ChaCha20-Poly1305 only.
- Use ECDSA or 2048+ bit RSA certificates with full chain, automate renewal (e.g. ACME / Let's Encrypt).
- Enable OCSP stapling and HSTS (`Strict-Transport-Security`).
- Disable compression and insecure renegotiation; test with an SSL scanner.

### Q15. Why does a TLS 1.3 ServerHello still say version 0x0303 (TLS 1.2)?
For middlebox compatibility. Many middleboxes broke when they saw unknown version numbers, so TLS 1.3 freezes the legacy version field at 0x0303 and negotiates the real version via the `supported_versions` extension. It also sends dummy ChangeCipherSpec messages for the same reason.
