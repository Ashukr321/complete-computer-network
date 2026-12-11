# Encryption

> Network Security · Topic 1

## Definition

**Encryption** transforms readable data (**plaintext**) into unreadable data (**ciphertext**) using an algorithm (**cipher**) and a **key**, so that only parties holding the correct key can recover the plaintext (**decryption**). It provides **confidentiality**; combined with MACs/AEAD and signatures it also provides **integrity** and **authenticity**.

Kerckhoffs's principle: a system must stay secure even if everything except the key is public - never rely on secret algorithms.

## How it works

1. Sender and receiver agree on an algorithm and obtain keys (pre-shared, or via key exchange).
2. Sender encrypts: `C = E(K, P)` (often with a random IV/nonce).
3. Ciphertext travels over an untrusted channel or is stored on disk.
4. Receiver decrypts: `P = D(K', C)`. In symmetric crypto `K' = K`; in asymmetric crypto `K'` is the private key matching the public key used to encrypt.
5. With authenticated encryption (AEAD), decryption also verifies a tag and fails if the ciphertext was tampered with.

## Key concepts / types

### Symmetric vs asymmetric

| Aspect | Symmetric | Asymmetric (public-key) |
|--------|-----------|-------------------------|
| Keys | One shared secret key | Key pair: public (shareable) + private (secret) |
| Speed | Very fast (AES-NI hardware) | 100-1000x slower |
| Key distribution | Hard - must share secret securely | Easy - publish the public key |
| Key size for ~128-bit security | 128-bit AES | RSA 3072-bit, ECC 256-bit |
| Use | Bulk data encryption | Key exchange, digital signatures, small data |
| Algorithms | AES (128/192/256), ChaCha20-Poly1305; legacy: DES (56-bit, broken), 3DES (deprecated), RC4 (broken) | RSA, ECC (ECDSA, Ed25519), Diffie-Hellman / ECDHE (X25519) |

- **AES** (Rijndael): 128-bit block cipher, standard since 2001 (FIPS 197).
- **ChaCha20-Poly1305**: stream cipher + MAC, fast on devices without AES hardware (mobile).
- **RSA**: security based on difficulty of factoring large integers.
- **ECC**: based on the elliptic-curve discrete log problem - smaller keys, faster.
- **Diffie-Hellman (DH/ECDH)**: not encryption itself; lets two parties derive a shared secret over a public channel. **Ephemeral** variants (DHE/ECDHE) give **forward secrecy**.

### Hybrid encryption (how TLS uses both)

Asymmetric crypto is used to **authenticate** the server and **agree on a key**; symmetric crypto encrypts the actual data.

TLS 1.3 handshake (simplified):
1. ClientHello: supported cipher suites + client ECDHE key share.
2. ServerHello: chosen suite + server ECDHE key share. Both compute the same shared secret, derive session keys with HKDF.
3. Server sends Certificate + CertificateVerify (signature with its private key, RSA/ECDSA) + Finished - all encrypted.
4. Client verifies certificate chain and signature, sends Finished.
5. Application data flows encrypted with AES-GCM or ChaCha20-Poly1305 using the session keys.

TLS 1.3 removed static RSA key exchange, so every connection has forward secrecy.

### Hashing vs encryption vs encoding

| | Encoding | Encryption | Hashing |
|-|----------|-----------|---------|
| Purpose | Data representation/transport | Confidentiality | Integrity, fingerprints, password storage |
| Reversible? | Yes, by anyone | Yes, with the key | No (one-way) |
| Key? | No | Yes | No (HMAC uses a key) |
| Output size | Varies with input | ~Input size | Fixed (SHA-256 = 256 bits) |
| Examples | Base64, URL encoding, UTF-8, hex | AES, RSA, ChaCha20 | SHA-256, SHA-3, BLAKE2; passwords: bcrypt, scrypt, Argon2 |

Base64 is **not** security. MD5 and SHA-1 are broken for collision resistance. Store passwords with a slow, salted hash (Argon2id, bcrypt), never encrypted or with plain SHA-256.

### Block cipher modes

| Mode | How | Notes |
|------|-----|-------|
| ECB | Each block encrypted independently | **Insecure**: identical plaintext blocks -> identical ciphertext (the "ECB penguin") |
| CBC | Each block XORed with previous ciphertext; random IV | Needs padding, sequential encryption; vulnerable to padding-oracle attacks if not combined with MAC (encrypt-then-MAC) |
| CTR | Encrypt a counter to make a keystream, XOR with plaintext | Parallelizable, no padding; never reuse nonce |
| GCM | CTR mode + GHASH authentication tag (AEAD) | Confidentiality + integrity; default in TLS; nonce reuse is catastrophic |

```js
// Node.js AES-256-GCM
const crypto = require('crypto');
const key = crypto.randomBytes(32);               // store in KMS, not code
const iv = crypto.randomBytes(12);                // unique per message
const c = crypto.createCipheriv('aes-256-gcm', key, iv);
const ct = Buffer.concat([c.update('secret data', 'utf8'), c.final()]);
const tag = c.getAuthTag();                        // send iv + ct + tag

const d = crypto.createDecipheriv('aes-256-gcm', key, iv);
d.setAuthTag(tag);
const pt = Buffer.concat([d.update(ct), d.final()]).toString(); // throws if tampered
```

### Encryption at rest vs in transit vs end-to-end

| Type | Protects | Examples |
|------|----------|----------|
| In transit | Data moving over networks from eavesdropping/MITM | TLS/HTTPS, SSH, IPsec, WireGuard |
| At rest | Stored data if disks/backups are stolen | BitLocker, LUKS, AWS KMS + S3 SSE, database TDE |
| End-to-end (E2EE) | Data from sender device to recipient device; servers only see ciphertext | Signal Protocol (WhatsApp, Signal), iMessage |

With TLS only, the server (and CDN terminating TLS) can read the data; with E2EE, even the service provider cannot.

### Digital signatures

1. Signer hashes the message: `h = SHA-256(m)`.
2. Signs the hash with the **private key**: `sig = Sign(priv, h)`.
3. Verifier recomputes the hash and checks `Verify(pub, h, sig)`.

Provides **integrity, authenticity, non-repudiation** (not confidentiality). Used in TLS certificates, JWT (RS256/ES256), code signing, Git commits, software updates.

Rule of thumb: **encrypt with recipient's public key, sign with your own private key.**

## Real-world example

Opening `https://bank.example`: ECDHE (X25519) establishes a shared secret, the server's certificate (signed by a CA) and CertificateVerify signature prove identity, AES-128-GCM encrypts traffic (in transit). The bank stores your data in a database encrypted with AES-256 keys managed in a KMS/HSM (at rest), and your password is stored as an Argon2/bcrypt hash.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Confidentiality even on untrusted networks/storage | Key management is hard (rotation, storage, loss = data loss) |
| AEAD also detects tampering | CPU overhead (small with hardware acceleration) |
| Compliance (PCI DSS, HIPAA, GDPR) | Misuse (ECB, nonce reuse, homemade crypto) breaks security |
| Enables trust on the Internet (TLS, signatures) | Hinders inspection (IDS, DLP) and search on data |

## Key points to remember

- Symmetric = one key, fast, bulk data (AES-GCM, ChaCha20-Poly1305). Asymmetric = key pair, slow, key exchange/signatures (RSA, ECC).
- TLS is hybrid: ECDHE for key agreement, signatures for auth, AES-GCM for data.
- Forward secrecy comes from ephemeral (EC)DHE keys.
- Encoding (Base64) is not encryption; hashing is one-way; passwords use slow salted hashes.
- Never use ECB; use AEAD (GCM) with unique nonces.
- At rest vs in transit vs end-to-end - E2EE hides data even from the server.
- Sign with private key, verify with public key; encrypt with public key, decrypt with private key.
- DES/3DES/RC4/MD5/SHA-1 are legacy - do not use for new systems.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
