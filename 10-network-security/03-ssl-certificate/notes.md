# SSL/TLS Certificate

> Network Security · Topic 3

## Definition

An **SSL/TLS certificate** is a digitally signed document (format **X.509 v3**, RFC 5280) that **binds a public key to an identity** (domain name, and optionally organization). It is issued and signed by a **Certificate Authority (CA)**. During the TLS handshake the server presents its certificate so the client can verify it is talking to the genuine `example.com` and use the public key to authenticate the key exchange. ("SSL" is the legacy name; SSL 2.0/3.0 are deprecated and today's protocol is TLS 1.2/1.3, but the term "SSL certificate" stuck.)

## What a certificate contains (X.509 fields)

| Field | Meaning |
|-------|---------|
| Version | v3 (supports extensions) |
| Serial Number | Unique per issuing CA, used in revocation |
| Signature Algorithm | e.g. `sha256WithRSAEncryption`, `ecdsa-with-SHA256` |
| Issuer | Distinguished Name of the CA that signed it |
| Validity | `Not Before` and `Not After` (public TLS certs max 398 days; trending shorter) |
| Subject | Entity the cert identifies (CN=www.example.com, O=..., C=...) |
| Subject Public Key Info | Public key + algorithm (RSA 2048+, ECDSA P-256) |
| Extensions: Subject Alternative Name (SAN) | DNS names/IPs the cert is valid for - browsers check **SAN**, not CN |
| Key Usage / Extended Key Usage | e.g. digitalSignature, serverAuth, clientAuth |
| Basic Constraints | `CA:TRUE/FALSE`, path length |
| Authority Info Access (AIA) | OCSP responder URL, issuer cert URL |
| CRL Distribution Points | Where to download the CRL |
| SCTs | Certificate Transparency proofs |
| Authority / Subject Key Identifier | Link cert to issuer key |
| Signature | CA's signature over all of the above |

```bash
openssl x509 -in cert.pem -noout -text          # inspect a certificate
openssl s_client -connect example.com:443 -servername example.com -showcerts   # view a live chain
```

## How it works

### Chain of trust

1. **Root CA** - self-signed certificate, preinstalled in OS/browser **trust stores** (Mozilla, Microsoft, Apple, Google). Kept offline.
2. **Intermediate CA** - certificate signed by the root; does day-to-day issuance. Limits exposure of the root key.
3. **Leaf (end-entity) certificate** - signed by the intermediate; issued to `www.example.com`.

The server must send **leaf + intermediate(s)** (not the root). The client builds a path up to a root it already trusts.

### How a browser validates a certificate

1. **Chain building**: leaf -> intermediate(s) -> trusted root in the trust store.
2. **Signature check**: each certificate's signature verifies with the issuer's public key.
3. **Validity period**: current time within `Not Before` / `Not After`.
4. **Hostname**: requested host matches a SAN entry (wildcard rules apply).
5. **Key usage / constraints**: EKU includes `serverAuth`; intermediates have `CA:TRUE`; name constraints honored.
6. **Revocation**:
   - **CRL** (Certificate Revocation List): CA publishes a signed list of revoked serials - can be large and stale.
   - **OCSP** (RFC 6960): client asks the CA's responder about one cert - adds latency, privacy leak (CA sees sites you visit), soft-fail when unreachable.
   - **OCSP stapling**: the server fetches a signed, time-stamped OCSP response and "staples" it into the TLS handshake - fast and private. (Browsers also use pushed lists like CRLSets/CRLite; Let's Encrypt has been phasing out OCSP in favor of CRLs.)
7. **Certificate Transparency**: Chrome/Safari require SCTs proving the cert was logged publicly.
8. **Proof of possession**: in the handshake the server signs data (CertificateVerify in TLS 1.3) with the private key matching the certificate's public key.

If any check fails, the browser shows an error such as `NET::ERR_CERT_DATE_INVALID` or `ERR_CERT_COMMON_NAME_INVALID`.

## Key concepts / types

### Validation levels

| Type | CA verifies | Issuance time | Typical use |
|------|-------------|---------------|-------------|
| DV (Domain Validated) | Control of the domain only (ACME HTTP-01/DNS-01, email) | Seconds-minutes | Blogs, most websites, APIs (Let's Encrypt) |
| OV (Organization Validated) | Domain + legal existence of organization | Days | Business sites, internal B2B |
| EV (Extended Validation) | Strict legal, physical, operational checks | Days-weeks | Banks, large enterprises; browsers no longer show the green bar |

All three give the **same encryption strength**; they differ in identity assurance.

### Coverage types

| Type | Covers | Example |
|------|--------|---------|
| Single-domain | One FQDN | `www.example.com` |
| Wildcard | One level of subdomains | `*.example.com` covers `api.example.com`, not `a.b.example.com` or `example.com` itself |
| Multi-domain (SAN / UCC) | Multiple listed names | `example.com`, `example.net`, `shop.example.org` |

### Let's Encrypt and ACME

Let's Encrypt is a free, automated, nonprofit CA issuing DV certificates valid **90 days**, using the **ACME** protocol (RFC 8555):
1. Client (certbot, acme.sh, Caddy, cert-manager) creates an account key and requests an order for domains.
2. CA issues challenges:
   - **HTTP-01**: serve a token at `http://<domain>/.well-known/acme-challenge/<token>` (port 80).
   - **DNS-01**: create a TXT record `_acme-challenge.<domain>` - required for wildcards.
   - **TLS-ALPN-01**: special cert on port 443.
3. CA validates, client submits a CSR, CA issues the certificate.
4. Client auto-renews (typically at 60 days).

```bash
sudo certbot --nginx -d example.com -d www.example.com     # obtain + configure nginx
sudo certbot renew --dry-run                               # test auto-renewal
```

### Generating a key and CSR with OpenSSL

```bash
# 1. Private key (keep secret, chmod 600)
openssl genrsa -out example.key 2048
# or ECDSA: openssl ecparam -genkey -name prime256v1 -out example.key

# 2. Certificate Signing Request with SANs
openssl req -new -key example.key -out example.csr \
  -subj "/C=IN/O=Example Pvt Ltd/CN=www.example.com" \
  -addext "subjectAltName=DNS:www.example.com,DNS:example.com"

# 3. Inspect the CSR
openssl req -in example.csr -noout -text

# Self-signed cert for local dev (not trusted by browsers)
openssl req -x509 -newkey rsa:2048 -nodes -keyout dev.key -out dev.crt -days 365 \
  -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"

# Check that cert and key match (compare outputs)
openssl x509 -noout -pubkey -in cert.pem | openssl sha256
openssl pkey -pubout -in example.key   | openssl sha256
```

The CSR contains the public key and subject info, signed with the private key. **The private key never leaves your server.**

### File formats

| Format | Encoding | Notes |
|--------|----------|-------|
| PEM (`.pem`, `.crt`, `.key`) | Base64 with `-----BEGIN CERTIFICATE-----` | Most common (Nginx, Apache) |
| DER (`.der`, `.cer`) | Binary | Java, Windows |
| PKCS#12 (`.pfx`, `.p12`) | Binary bundle of cert + chain + private key, password-protected | IIS, Windows, Java keystores |

## Real-world example

Nginx serving `https://shop.example.com`:

```nginx
server {
    listen 443 ssl http2;
    server_name shop.example.com;
    ssl_certificate     /etc/letsencrypt/live/shop.example.com/fullchain.pem;  # leaf + intermediate
    ssl_certificate_key /etc/letsencrypt/live/shop.example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    ssl_stapling on;
    ssl_stapling_verify on;
    add_header Strict-Transport-Security "max-age=63072000; includeSubDomains; preload" always;
}
```

A common bug is configuring `cert.pem` instead of `fullchain.pem`: desktop Chrome may still work (AIA fetching / cached intermediates) while Android, curl or Java clients fail with "unable to get local issuer certificate".

## Advantages / benefits

| Benefit | Explanation |
|---------|-------------|
| Encryption | Enables TLS: confidentiality of passwords, cookies, payment data |
| Authentication | Proves the server's identity, prevents impersonation/MITM |
| Integrity | Data cannot be modified in transit undetected |
| Trust and UX | Padlock instead of "Not secure" warning; required for HTTP/2 in browsers, Service Workers, geolocation, etc. |
| SEO | Google uses HTTPS as a (light) ranking signal |
| Compliance | PCI DSS, HIPAA require encryption in transit |

Disadvantages: renewal/expiry management (expired certs cause outages), cost for OV/EV, private key protection, misconfigured chains.

## Key points to remember

- Certificate = public key + identity + CA signature (X.509 v3).
- Chain: root (in trust store) -> intermediate -> leaf; server sends leaf + intermediates.
- Browser checks: chain/signatures, validity dates, SAN hostname, key usage, revocation, CT, and proof of private key possession.
- Revocation: CRL (list), OCSP (query), OCSP stapling (server attaches response).
- DV/OV/EV differ in identity checks, not encryption strength.
- Wildcard covers one subdomain level; SAN cert lists many names.
- Let's Encrypt: free 90-day DV via ACME (HTTP-01, DNS-01, TLS-ALPN-01); wildcards need DNS-01.
- CSR carries the public key; private key stays on the server.
- Automate renewal and monitor expiry.
- Reference: [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280), [RFC 8555 (ACME)](https://www.rfc-editor.org/rfc/rfc8555)

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
