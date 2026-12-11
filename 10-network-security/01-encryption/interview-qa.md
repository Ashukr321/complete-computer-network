# Encryption — Interview Questions & Answers

## Basic

### Q1. What is encryption?
Converting plaintext into ciphertext using an algorithm and a key so only holders of the right key can read it. It provides confidentiality.

### Q2. Symmetric vs asymmetric encryption?
Symmetric: same key encrypts and decrypts, fast, used for bulk data (AES, ChaCha20); problem is sharing the key. Asymmetric: public key encrypts/verifies, private key decrypts/signs, slow, solves key distribution (RSA, ECC).

### Q3. Encoding vs encryption vs hashing?
Encoding (Base64) changes representation, reversible by anyone, no security. Encryption is reversible with a key, for confidentiality. Hashing is one-way, fixed-size output, for integrity and password storage.

### Q4. Why is DES no longer used?
Its 56-bit key can be brute-forced in hours (EFF Deep Crack did it in 1998). 3DES is slow and has a 64-bit block size (Sweet32 attack) and is deprecated. AES replaced both.

### Q5. What is a digital signature?
A value created by signing a message's hash with a private key. Anyone with the public key can verify that the message came from the key owner and was not modified (integrity, authenticity, non-repudiation).

## Intermediate

### Q6. Why does TLS use both asymmetric and symmetric encryption?
Asymmetric crypto solves authentication and key agreement but is slow; symmetric crypto is fast but needs a shared key. TLS uses ECDHE + certificate signatures to agree on keys securely, then AES-GCM/ChaCha20 for the bulk data (hybrid encryption).

### Q7. What is forward secrecy?
Compromise of a server's long-term private key does not allow decryption of past recorded sessions. Achieved with ephemeral (EC)DHE key exchange where session keys are derived from per-connection keys that are discarded. Static RSA key exchange (removed in TLS 1.3) lacked it.

### Q8. Why is ECB mode insecure and what should you use instead?
ECB encrypts each block independently, so identical plaintext blocks produce identical ciphertext, leaking patterns (the ECB penguin image). Use an AEAD mode like AES-GCM or ChaCha20-Poly1305 with a unique nonce per message.

### Q9. Encryption at rest vs in transit vs end-to-end?
In transit (TLS) protects data on the network but the server sees plaintext. At rest (disk/DB/KMS encryption) protects stored data against stolen media/backups. End-to-end encrypts on the sender's device and decrypts only on the recipient's, so even the service provider cannot read it (Signal Protocol).

### Q10. How should passwords be stored?
Not encrypted (reversible) and not with fast hashes (SHA-256, MD5). Use a slow, salted, memory-hard password hash: Argon2id, scrypt or bcrypt, with a per-user random salt (and optionally a server-side pepper). Compare with constant-time functions.

## Advanced

### Q11. What goes wrong if you reuse a nonce in AES-GCM?
Two ciphertexts under the same key and nonce share a keystream, so `C1 xor C2 = P1 xor P2`, leaking plaintext. Worse, it lets an attacker recover the GHASH authentication key and forge messages. Use random 96-bit nonces with key rotation before ~2^32 messages, or counters, or nonce-misuse-resistant AES-GCM-SIV.

### Q12. Design encryption for sensitive user data (PII) in a backend service.
- In transit: TLS 1.2+/1.3 everywhere, including internal (mTLS between services).
- At rest: disk/DB encryption + **envelope encryption** for sensitive fields: a per-record/tenant data key (DEK) encrypts data with AES-256-GCM, the DEK is encrypted by a master key (KEK) in KMS/HSM.
- Key rotation, least-privilege access to KMS, audit logs.
- Blind indexes / HMAC for searchable fields; never log plaintext PII.

### Q13. RSA vs ECC - which would you choose for a new system?
ECC (Ed25519 for signatures, X25519 for key exchange, or P-256 for compliance): 256-bit keys give ~128-bit security vs RSA 3072-bit, faster handshakes and smaller certificates. RSA remains for compatibility with legacy clients. Both are threatened by large quantum computers; post-quantum hybrids (ML-KEM / X25519MLKEM768) are being deployed in TLS.

### Q14. Explain how HTTPS defeats a MITM on public Wi-Fi, and when it does not.
The attacker cannot read traffic (ECDHE + AES-GCM) and cannot impersonate the server without a private key whose certificate chains to a trusted CA and matches the hostname. It fails if the user clicks through certificate warnings, a malicious root CA is installed on the device, the site is not HTTPS on first visit (SSL stripping - mitigated by HSTS/preload), or a CA misissues a certificate (mitigated by Certificate Transparency).

### Q15. A teammate "encrypts" API tokens in the DB with Base64 and SHA-256. Review it.
Base64 is reversible encoding - zero protection. SHA-256 is one-way, so it is fine for **verifying** API tokens (store hash, compare hash of the presented token - tokens are high-entropy so a fast hash is acceptable), but not if the app must later retrieve the original (e.g. third-party credentials) - then use AES-GCM with keys in KMS. Also compare in constant time and show tokens only once at creation.
