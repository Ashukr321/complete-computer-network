# SSL/TLS Certificate — Interview Questions & Answers

## Basic

### Q1. What is an SSL/TLS certificate?
An X.509 digital document, signed by a Certificate Authority, that binds a public key to a domain name (and optionally an organization). It lets clients authenticate a server and set up an encrypted TLS connection.

### Q2. What information does a certificate contain?
Version, serial number, signature algorithm, issuer, validity period, subject, public key, extensions (Subject Alternative Names, key usage, basic constraints, OCSP/CRL locations, SCTs) and the CA's signature.

### Q3. What is a Certificate Authority?
A trusted organization (DigiCert, Let's Encrypt, Sectigo, GlobalSign) that verifies the applicant's identity or domain control and signs certificates. Its root certificates are preinstalled in browser/OS trust stores.

### Q4. DV vs OV vs EV?
DV: only domain control is verified (fast, free via Let's Encrypt). OV: domain + organization identity. EV: extensive legal/organizational vetting. Encryption strength is identical; only identity assurance differs.

### Q5. What is a wildcard certificate?
A certificate for `*.example.com` that is valid for any single-level subdomain (`api.example.com`, `www.example.com`) but not for `example.com` itself or deeper levels like `a.b.example.com`.

## Intermediate

### Q6. Explain the chain of trust.
Root CA (self-signed, in trust stores) signs an intermediate CA certificate, which signs the server's leaf certificate. The server sends leaf + intermediates; the client verifies each signature up to a trusted root. Intermediates keep the root key offline and limit blast radius.

### Q7. How does a browser validate a certificate?
Builds the chain to a trusted root, verifies signatures, checks validity dates, matches the hostname against SAN entries, checks key usage and constraints, checks revocation (CRL/OCSP/stapling or browser-pushed lists), checks Certificate Transparency SCTs, and verifies the server's handshake signature proves possession of the private key.

### Q8. CRL vs OCSP vs OCSP stapling?
CRL: CA publishes a list of revoked serials; clients download it (can be large, stale). OCSP: client queries the CA about one certificate (latency, privacy leak, soft-fail). OCSP stapling: the server periodically fetches the signed OCSP response and includes it in the TLS handshake - no extra lookup by the client.

### Q9. What is a CSR and what does it contain?
A Certificate Signing Request (PKCS#10) containing the public key, subject information (CN, O, C) and requested SANs, signed with the matching private key to prove possession. The CA uses it to issue the certificate. The private key never leaves the server.

```bash
openssl req -new -newkey rsa:2048 -nodes -keyout site.key -out site.csr \
  -subj "/CN=www.example.com" -addext "subjectAltName=DNS:www.example.com,DNS:example.com"
```

### Q10. How does Let's Encrypt verify domain ownership?
Through ACME challenges: HTTP-01 (serve a token file at `/.well-known/acme-challenge/` on port 80), DNS-01 (publish a TXT record at `_acme-challenge.domain` - required for wildcards), or TLS-ALPN-01 (special certificate on port 443). Certificates last 90 days and are auto-renewed.

## Advanced

### Q11. Site works in Chrome on desktop but curl and Android clients say "unable to get local issuer certificate". Why?
The server sends only the leaf certificate without the intermediate. Desktop browsers may fetch missing intermediates via AIA or have them cached; curl, Java, many mobile clients do not. Fix: configure the full chain (`fullchain.pem` in Nginx) and verify with `openssl s_client -connect host:443 -servername host -showcerts` or SSL Labs.

### Q12. Production went down because a certificate expired. How do you prevent it?
- Automate issuance/renewal (ACME: certbot, cert-manager in Kubernetes, cloud-managed certs like AWS ACM).
- Monitor expiry with alerts at 30/14/7 days (Prometheus blackbox exporter, uptime tools) on every endpoint, including internal services and mTLS certs.
- Inventory certificates; reload servers after renewal; test renewals with `--dry-run`.

### Q13. Your private key was leaked. What steps do you take?
Generate a new key pair and CSR, get a new certificate, deploy it everywhere, then **revoke** the old certificate with the CA (reason keyCompromise). Rotate any secrets that may have been exposed, review access logs, and investigate how the key leaked. Forward secrecy (ECDHE) means past recorded traffic stays safe.

### Q14. What is Certificate Transparency and why does it matter?
CT (RFC 6962) requires CAs to log every publicly trusted certificate in append-only, publicly auditable logs; the certificate carries Signed Certificate Timestamps. Domain owners can monitor logs (crt.sh) for certificates they did not request, detecting misissuance or compromised CAs. Chrome and Safari require CT for trust.

### Q15. How do you implement mutual TLS (mTLS) between microservices?
Each service gets a client/server certificate from an internal CA (Vault PKI, SPIFFE/SPIRE, or a service mesh like Istio/Linkerd that automates it). Both sides present certificates and validate against the internal CA; identity in the SAN (e.g. SPIFFE ID) drives authorization. Use short-lived certificates with automatic rotation instead of relying on revocation.
