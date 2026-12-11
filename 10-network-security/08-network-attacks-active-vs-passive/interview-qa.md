# Network Attacks: Active vs Passive — Interview Questions & Answers

## Basic

### Q1. What is the difference between active and passive attacks?
Passive attacks only observe or capture traffic without altering it (eavesdropping, traffic analysis); they threaten confidentiality. Active attacks modify, inject, replay or block traffic (MITM, DoS, spoofing); they threaten integrity and availability.

### Q2. Give examples of passive attacks.
Packet sniffing/eavesdropping (Wireshark on unencrypted traffic), traffic analysis (inferring activity from metadata), passive OS fingerprinting and monitoring.

### Q3. Give examples of active attacks.
Masquerade, replay, message modification, DoS/DDoS, man-in-the-middle, session hijacking, IP/ARP/DNS spoofing.

### Q4. Why are passive attacks hard to detect?
They do not change data or generate abnormal traffic; the attacker just reads copies (e.g. on a shared medium or mirrored port). The defence is prevention, mainly encryption.

### Q5. What is a DoS vs DDoS attack?
DoS: one source exhausts a target's resources (bandwidth, CPU, connection table). DDoS: many distributed sources (botnet) do it, making source blocking difficult and volumes much larger (often amplified via DNS, NTP, memcached).

## Intermediate

### Q6. What is a replay attack and how do you prevent it?
The attacker captures a valid message (e.g. auth token) and resends it later to repeat its effect. Even encrypted messages can be replayed. Prevent with nonces, timestamps, sequence numbers and short-lived tokens (as in Kerberos, TLS, IPsec anti-replay windows).

### Q7. How does a man-in-the-middle attack work on a LAN?
The attacker uses ARP spoofing to associate its MAC with the gateway's IP in the victim's ARP cache (and vice versa), so traffic flows through it. It can then sniff or modify traffic, or strip TLS. Defences: Dynamic ARP Inspection with DHCP snooping, TLS with HSTS, VPN.

### Q8. Map attacks to the CIA triad.
- Confidentiality: eavesdropping, traffic analysis, MITM.
- Integrity: modification, replay, MITM, session hijacking.
- Availability: DoS/DDoS.
- Authenticity: masquerade, spoofing.

### Q9. What is session hijacking?
Taking over an existing authenticated session, usually by stealing a session cookie (XSS, sniffing on HTTP, malware) or predicting TCP sequence numbers. Prevent with HTTPS-only, `Secure`, `HttpOnly`, `SameSite` cookies, session ID rotation on login, binding sessions to context and short timeouts.

### Q10. IDS vs IPS?
| IDS | IPS |
|-----|-----|
| Monitors a copy of traffic (span/tap) | Inline in the traffic path |
| Detects and alerts | Detects and blocks |
| No latency impact | Can add latency, false positives block legit traffic |
Examples: Snort, Suricata (both modes), Zeek (monitoring).

## Advanced

### Q11. Traffic is encrypted with TLS. Is the organisation safe from passive attacks?
Contents are protected, but traffic analysis still reveals IPs, timing, volumes, SNI hostnames (unless ECH is used) and DNS queries (unless DoH/DoT). Sensitive environments add padding, VPN/tunnels, encrypted DNS and ECH to reduce metadata leakage.

### Q12. Your website is suddenly unreachable and the firewall shows a huge number of half-open connections. What is happening and how do you respond?
A SYN flood (active DoS) exhausting the connection/state table. Response: enable SYN cookies or firewall SYN proxy, rate-limit per source, shorten SYN-RECEIVED timeouts, contact ISP/DDoS provider for upstream scrubbing, use CDN/anycast, and capture traffic for forensics.

### Q13. How would you detect an ARP spoofing attack?
Look for duplicate IP-to-MAC mappings or frequent gratuitous ARPs (arpwatch, IDS rules), the gateway's MAC changing in `arp -a`, switch DAI violation logs, and TLS certificate warnings for users. Prevent with DAI + DHCP snooping and port security.

### Q14. Why is IP spoofing useful for DDoS reflection, and how is it mitigated globally?
The attacker sends small requests to open DNS/NTP/memcached servers with the victim's IP as source; servers send large replies to the victim (amplification). Mitigation: BCP 38 ingress filtering by ISPs, uRPF, closing open resolvers/reflectors, response rate limiting, and upstream scrubbing for the victim.

### Q15. Design defences for a company's public web application against both passive and active attacks.
TLS 1.2+/1.3 with HSTS (anti-sniffing, anti-MITM); WAF for injection attacks; CDN with DDoS protection and rate limiting; MFA and secure session cookies (anti-masquerade, hijacking); signed tokens with expiry and nonces (anti-replay); IDS/IPS plus SIEM for detection; network segmentation and least-privilege firewall rules; regular patching and penetration tests.
