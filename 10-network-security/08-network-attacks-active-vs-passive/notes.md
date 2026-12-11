# Network Attacks: Active vs Passive

> Network Security · Topic 8

## Definition

A **network attack** is any attempt to gain unauthorised access to, observe, disrupt or alter data or resources on a network. Attacks are classified (as in ITU-T X.800 / RFC 4949) into:

- **Passive attacks**: the attacker only **observes or monitors** communications without changing them. Goal: obtain information. Hard to detect, so the focus is **prevention**.
- **Active attacks**: the attacker **modifies, injects, replays or blocks** data or systems. Goal: alter or disrupt. Easier to detect but hard to prevent completely, so the focus is **detection and recovery**.

## How it works

Typical attack lifecycle:

1. **Reconnaissance** (often passive): sniffing, traffic analysis, OSINT, scanning.
2. **Gaining position**: joining the same Wi-Fi, ARP/DNS spoofing, compromising a router.
3. **Exploitation** (active): intercept and modify, replay credentials, hijack sessions, flood services.
4. **Maintaining access / covering tracks**: persistence, log tampering.

## Key concepts / types

### Passive attacks

| Attack | Description | Example |
|--------|-------------|---------|
| Eavesdropping / sniffing (release of message contents) | Capturing packets to read contents | Wireshark on open Wi-Fi capturing HTTP or Telnet passwords |
| Traffic analysis | Inferring information from patterns (who talks to whom, when, how much) even when encrypted | Detecting a VoIP call or website visited from packet sizes and timing |
| Port/network monitoring | Silent observation to map hosts and services | Passive OS fingerprinting (p0f) |

### Active attacks

| Attack | Description | Example |
|--------|-------------|---------|
| Masquerade | Attacker pretends to be a legitimate entity | Login with stolen credentials, rogue access point (evil twin) |
| Replay | Captured valid data retransmitted later to produce an unauthorised effect | Replaying an authentication token or a "transfer money" message |
| Modification of messages | Altering, delaying or reordering data in transit | Changing the account number in a payment request |
| Denial of Service (DoS) | Making a service unavailable by exhausting resources | SYN flood, Ping of Death, Slowloris |
| DDoS | DoS from many distributed sources (botnets) | Mirai botnet; DNS/NTP/memcached amplification |
| Man-in-the-Middle (MITM) | Attacker secretly relays and possibly alters traffic between two parties | ARP spoofing on LAN, SSL stripping, rogue Wi-Fi |
| Session hijacking | Taking over an authenticated session | Stealing session cookie via XSS or sniffing, TCP sequence prediction |
| Spoofing | Forging identity fields | IP spoofing, MAC spoofing, ARP spoofing, DNS spoofing/cache poisoning, email spoofing |

### Active vs passive comparison

| Aspect | Passive attack | Active attack |
|--------|----------------|---------------|
| Action | Observe/monitor only | Modify, inject, disrupt |
| System/data changed | No | Yes |
| Victim awareness | Usually unaware | Often noticed (outage, alerts) |
| Detection | Very hard | Easier (IDS, logs, integrity checks) |
| Main defence | Prevention (encryption) | Detection + response + prevention |
| CIA impact | Confidentiality | Integrity and availability (and authenticity) |
| Examples | Sniffing, traffic analysis | MITM, DoS, replay, spoofing, hijacking |
| Often | Precedes an active attack (recon) | The actual damage phase |

### CIA triad mapping

| Attack | Confidentiality | Integrity | Availability |
|--------|-----------------|-----------|--------------|
| Eavesdropping | X | | |
| Traffic analysis | X | | |
| Masquerade | X | X | |
| Replay | | X | |
| Modification | | X | |
| DoS / DDoS | | | X |
| MITM | X | X | |
| Session hijacking | X | X | |
| Spoofing | X | X | (X if used for DoS) |

### Prevention and detection measures

| Threat | Countermeasures |
|--------|-----------------|
| Sniffing, traffic analysis | Encryption (TLS 1.3, IPsec, WPA3, SSH), VPN, switched networks, padding/traffic shaping, avoid open Wi-Fi |
| Masquerade | Strong authentication, MFA, certificates, 802.1X |
| Replay | Nonces, timestamps, sequence numbers, short-lived tokens (Kerberos, TLS, IPsec anti-replay window) |
| Modification | Integrity checks: HMAC, digital signatures, AEAD (AES-GCM) |
| DoS / DDoS | Rate limiting, SYN cookies, CDN/anycast scrubbing, upstream filtering, autoscaling |
| MITM | TLS with certificate validation, HSTS, certificate pinning, Dynamic ARP Inspection, DNSSEC |
| Session hijacking | HTTPS everywhere, `Secure`/`HttpOnly`/`SameSite` cookies, session rotation after login, timeouts |
| Spoofing | Ingress/egress filtering (BCP 38), uRPF, DHCP snooping, port security, SPF/DKIM/DMARC |
| General | Firewalls, IDS (detect, e.g. Snort, Suricata, Zeek) and IPS (inline, block), SIEM, logging, patching |

**IDS vs IPS**: IDS is out-of-band and alerts; IPS is inline and can block. Both use signature-based and anomaly-based detection.

## Real-world example

On a coffee-shop Wi-Fi, an attacker runs ARP spoofing to become the victim's gateway (active MITM). They first passively sniff traffic, then use SSL stripping to downgrade an HTTP-to-HTTPS redirect and capture a login (masquerade later). HSTS preloading on the site and a VPN on the laptop would have defeated this, and Dynamic ARP Inspection on an enterprise switch would block the spoofing.

## Key points to remember

- Passive = read only, threatens confidentiality, hard to detect, prevent with encryption.
- Active = modify/disrupt, threatens integrity and availability, detect with IDS/IPS and integrity checks.
- X.800 active categories: masquerade, replay, modification of messages, denial of service.
- Traffic analysis works even on encrypted traffic (metadata).
- Replay is defeated by nonces/timestamps/sequence numbers, not by encryption alone.
- MITM defeated by authenticated encryption with proper certificate validation.
- DDoS mitigation needs capacity and upstream scrubbing, not just a firewall.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
