# Firewall

> Network Security · Topic 5

## Definition

A **firewall** is a network security device or software that **monitors and controls incoming and outgoing traffic** according to a defined set of security rules. It sits at a boundary between networks of different trust levels (e.g. internal LAN vs Internet) and decides to **allow, deny (drop) or reject** each packet or connection. The core principle is **default deny**: block everything not explicitly permitted.

## How it works

1. A packet arrives on an interface (inbound or outbound direction).
2. The firewall extracts attributes: source/destination IP, protocol, source/destination port, TCP flags, interface, and (for advanced firewalls) connection state, application, user, content.
3. Rules are evaluated **top-down; the first match wins**.
4. The matched rule's action is applied: `ALLOW`, `DENY/DROP` (silently discard) or `REJECT` (discard and send TCP RST / ICMP unreachable). Logging may be enabled.
5. If no rule matches, the **default policy** (should be deny) applies. Many vendors add an implicit "deny all" at the end.
6. Stateful firewalls record allowed connections in a **state table**, so return traffic is automatically permitted.

## Key concepts / types

### Firewall types by inspection method

| Type | OSI layer | Checks | Pros | Cons |
|------|-----------|--------|------|------|
| Packet filtering (stateless) | 3–4 | IP, port, protocol per packet, no memory | Fast, cheap, in routers (ACLs) | No context; spoofing; must open return ports manually |
| Stateful inspection | 3–4 (+state) | Tracks connections in a state table (SYN, ESTABLISHED) | Return traffic auto-allowed, blocks out-of-state packets | State table exhaustion (SYN flood); no payload view |
| Circuit-level gateway | 5 (session) | Validates TCP handshake/session (e.g. SOCKS) without inspecting data | Hides internal hosts | No content inspection |
| Application-level / proxy firewall | 7 | Terminates connection, inspects full application data (HTTP, FTP, SMTP) | Deep inspection, content filtering, user auth | Slower, per-protocol proxies needed |
| Next-Generation Firewall (NGFW) | 3–7 | Stateful + DPI + application identification + IPS + user identity + TLS inspection + threat intel | Comprehensive, app-aware policies ("allow Slack, block BitTorrent") | Expensive, complex, performance cost |
| Web Application Firewall (WAF) | 7 (HTTP) | Protects web apps from SQLi, XSS, OWASP Top 10 | Specialised for web | Only HTTP(S); rule tuning needed |

### By deployment form

| Form | Description | Examples |
|------|-------------|----------|
| Hardware (network) firewall | Dedicated appliance at the perimeter, protects whole network | Palo Alto, Fortinet FortiGate, Cisco Firepower |
| Software (host-based) firewall | Runs on each host, protects that machine | Windows Defender Firewall, iptables/nftables, ufw, macOS pf |
| Cloud firewall / FWaaS | Delivered as a cloud service or virtual appliance | AWS Security Groups (stateful) and NACLs (stateless), Azure Firewall, Cloudflare |

### Inbound vs outbound rules

- **Inbound (ingress)**: traffic entering the protected network/host; default deny, allow only published services (e.g. 443 to web server).
- **Outbound (egress)**: traffic leaving; often allowed by default on hosts but should be restricted on servers to stop data exfiltration and malware C2.

### Sample rule set (ACL)

| # | Direction | Source | Destination | Protocol/Port | Action |
|---|-----------|--------|-------------|---------------|--------|
| 1 | In | Any | 203.0.113.10 (web) | TCP 443 | Allow |
| 2 | In | Any | 203.0.113.10 | TCP 80 | Allow (redirect to 443) |
| 3 | In | 198.51.100.0/24 (admin office) | 203.0.113.10 | TCP 22 | Allow |
| 4 | Out | 10.0.0.0/8 | Any | TCP 80, 443 | Allow |
| 5 | Out | 10.0.0.0/8 | 10.0.0.53 | UDP/TCP 53 | Allow |
| 6 | Any | Any | Any | Any | Deny + log |

Order matters: specific rules above general ones.

### DMZ architecture

A **DMZ (demilitarised zone / perimeter network)** is a separate subnet for public-facing servers (web, mail, DNS). Common design with a three-legged firewall or two firewalls:

- Internet → DMZ: allow only needed ports (443, 25).
- Internet → Internal: deny.
- DMZ → Internal: deny, except specific required flows (e.g. app server to DB port).
- Internal → DMZ/Internet: allowed per policy.

If a DMZ server is compromised, the attacker still faces the firewall before reaching internal systems.

### Command examples

**iptables (Linux)**

```bash
iptables -P INPUT DROP                                   # default deny inbound
iptables -A INPUT -i lo -j ACCEPT                        # allow loopback
iptables -A INPUT -m conntrack --ctstate ESTABLISHED,RELATED -j ACCEPT   # stateful
iptables -A INPUT -p tcp --dport 22 -s 198.51.100.0/24 -j ACCEPT
iptables -A INPUT -p tcp -m multiport --dports 80,443 -j ACCEPT
iptables -L -n -v --line-numbers                         # list rules
```

(nftables is the modern replacement for iptables in Linux.)

**ufw (Ubuntu)**

```bash
sudo ufw default deny incoming
sudo ufw default allow outgoing
sudo ufw allow 22/tcp
sudo ufw allow from 192.168.1.0/24 to any port 5432 proto tcp
sudo ufw enable
sudo ufw status numbered
```

**Windows Defender Firewall (PowerShell / netsh)**

```powershell
New-NetFirewallRule -DisplayName "Allow HTTPS" -Direction Inbound -Protocol TCP -LocalPort 443 -Action Allow
Get-NetFirewallProfile | Select-Object Name, Enabled
netsh advfirewall firewall add rule name="Block Telnet" dir=in action=block protocol=TCP localport=23
```

## Real-world example

An e-commerce company places its web servers in a DMZ behind an NGFW. Inbound only TCP 443 is allowed to the load balancer; a WAF in front blocks SQL injection. The app servers in the internal zone accept only TCP 8080 from the DMZ, and the database accepts only TCP 5432 from app servers. Egress from servers is limited to update repositories. In AWS the same is modelled with security groups (stateful, per instance) and NACLs (stateless, per subnet).

## Advantages / Disadvantages (limitations)

| Advantages | Limitations |
|------------|-------------|
| Blocks unauthorised access and scans | Cannot stop attacks over allowed ports (e.g. exploit via 443) without DPI/WAF |
| Enforces segmentation and least privilege | Cannot protect against insider threats inside the same zone |
| Logging and auditing of traffic | Encrypted traffic hides payload unless TLS is inspected |
| Can hide internal topology (NAT, proxy) | Does not stop phishing, malware via USB, social engineering |
| | Misconfigured or overly permissive rules ("any any") negate it |
| | Can be a bottleneck / single point of failure without HA |

## Key points to remember

- Firewall = rule-based filter between trust zones; first match wins; default deny.
- Stateless filters look at single packets; stateful tracks connections; proxy/application inspects L7; NGFW adds app-ID, IPS, user identity.
- WAF protects web apps (OWASP Top 10), not general network traffic.
- AWS: security group = stateful, allow-only; NACL = stateless, allow and deny, ordered rules.
- DMZ isolates public servers from the internal network.
- DROP is silent, REJECT replies (RST/ICMP).
- Firewalls are one layer of defence in depth, not a complete solution.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
