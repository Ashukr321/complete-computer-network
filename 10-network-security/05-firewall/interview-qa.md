# Firewall — Interview Questions & Answers

## Basic

### Q1. What is a firewall?
A hardware or software security system that monitors and filters incoming and outgoing traffic based on rules, placed between networks of different trust levels. It allows, drops or rejects traffic, ideally with a default-deny policy.

### Q2. What are the main types of firewalls?
Packet filtering (stateless), stateful inspection, circuit-level gateway, application-level/proxy firewall, next-generation firewall (NGFW). Also WAF for web applications. By form: hardware, software/host-based, cloud.

### Q3. Difference between hardware and software firewall?
Hardware (network) firewalls are dedicated appliances protecting an entire network at the perimeter. Software (host) firewalls run on individual machines (Windows Defender Firewall, iptables) and protect that host, including from other internal hosts. Use both for defence in depth.

### Q4. What is the difference between DROP and REJECT?
DROP silently discards the packet (sender times out, reveals less). REJECT discards and returns an error (TCP RST or ICMP port unreachable), so the client fails fast. DROP is common on Internet-facing interfaces.

### Q5. What is a DMZ?
A separate network segment for public-facing servers (web, mail, DNS), isolated from both Internet and internal LAN by firewall rules. If a DMZ server is breached, the internal network is still protected.

## Intermediate

### Q6. Stateless vs stateful firewall?
| Stateless | Stateful |
|-----------|----------|
| Judges each packet alone | Tracks connections in a state table |
| Must explicitly allow return traffic (e.g. high ports) | Return traffic of allowed sessions auto-permitted |
| Fast, simple (router ACLs, AWS NACL) | More secure (AWS security groups, most modern firewalls) |

### Q7. What makes an NGFW "next-generation"?
Beyond stateful filtering it adds deep packet inspection, application identification regardless of port, integrated IPS, user/group-based policies (AD integration), TLS decryption, URL filtering and threat-intelligence feeds.

### Q8. Why does rule order matter?
Rules are evaluated top-down and the first match is applied. A broad "allow any" above a specific deny makes the deny useless. Place specific rules first, general rules later, and a final deny-all with logging.

### Q9. How is a WAF different from a network firewall?
A WAF works at Layer 7 for HTTP/HTTPS only, inspecting requests for SQL injection, XSS, path traversal, bot abuse (OWASP Top 10). A network firewall filters by IP/port/protocol/app across all traffic. They are complementary.

### Q10. Write ufw rules to allow SSH only from 10.0.0.0/24 and HTTPS from anywhere.
```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow from 10.0.0.0/24 to any port 22 proto tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

## Advanced

### Q11. Users can browse websites but cannot reach an internal app on port 8443 through the firewall. How do you troubleshoot?
Check rule order and whether a rule permits 8443 to that host; check NAT/port-forwarding; look at firewall logs for drops; test with `Test-NetConnection host -Port 8443` or `nc -vz host 8443`; confirm the host firewall (Windows Defender/iptables) also allows it and the app listens on the right interface (`ss -tlnp`); check for asymmetric routing breaking stateful inspection.

### Q12. A stateful firewall becomes unresponsive during an attack. What might be happening?
A SYN flood or connection flood is exhausting the state table (or CPU). Mitigations: SYN cookies/SYN proxy on the firewall, per-source connection limits, shorter embryonic timeouts, upstream DDoS scrubbing, and sizing the state table appropriately.

### Q13. Design firewalling for a three-tier web application in the cloud.
- Public subnet: load balancer, security group allows 443 from 0.0.0.0/0.
- App subnet (private): SG allows 8080 only from the LB's SG.
- DB subnet (private): SG allows 5432 only from the app SG.
- NACLs as coarse stateless guardrails; WAF on the LB; egress via NAT gateway restricted to needed endpoints; flow logs enabled; admin access via bastion or SSM, not open SSH.

### Q14. Why can a firewall not fully protect against modern attacks?
Attacks ride allowed channels (phishing, malicious downloads over 443, compromised credentials, supply-chain), use encryption to hide payload, or come from insiders and lateral movement inside a trust zone. Need defence in depth: EDR, IDS/IPS, segmentation/zero trust, MFA, patching and monitoring.

### Q15. Explain egress filtering and why it matters.
Restricting outbound traffic to only what is needed (e.g. servers may only reach update mirrors and specific APIs). It limits malware command-and-control, data exfiltration, crypto-mining and use of the host as an attack source. Combine with DNS filtering and proxy logging for visibility.
