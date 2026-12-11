# Application Layer Protocols — Interview Questions & Answers

## Basic

### Q1. What is the role of the application layer?
It provides network services directly to user applications (web, email, file transfer, name resolution, remote access) and defines message formats and exchange rules for them. It relies on the transport layer for delivery.

### Q2. Give the default ports of common protocols.
| Protocol | Port |
|---|---|
| FTP | 20 data, 21 control |
| SSH / SFTP | 22 |
| Telnet | 23 |
| SMTP | 25 (587 submission) |
| DNS | 53 |
| DHCP | 67 server / 68 client |
| HTTP / HTTPS | 80 / 443 |
| POP3 / IMAP | 110 / 143 |
| SNMP | 161 / 162 |

### Q3. Which protocols use UDP?
DNS (queries), DHCP, TFTP, SNMP, NTP, and HTTP/3 (via QUIC). They favour low overhead, short exchanges, or broadcast.

### Q4. What is the difference between SMTP, POP3 and IMAP?
SMTP sends/relays email (push). POP3 downloads mail to one device and usually deletes it from the server. IMAP keeps mail on the server and syncs folders/flags across devices.

### Q5. Why is SSH preferred over Telnet?
Telnet sends everything, including passwords, in plaintext on port 23. SSH (port 22) encrypts the session, authenticates the server via host keys, supports key-based user authentication, and offers tunnelling and file transfer (SCP/SFTP).

## Intermediate

### Q6. Why does DNS use both UDP and TCP?
UDP for normal queries — fast, no handshake, single small request/response. TCP for zone transfers (AXFR/IXFR) and when the response exceeds the UDP size limit (512 bytes classic, larger with EDNS0) — the server sets the TC (truncated) bit and the client retries over TCP.

### Q7. Explain the DHCP process.
DORA: client broadcasts DISCOVER (UDP 68 to 67), server sends OFFER, client broadcasts REQUEST for the chosen offer, server sends ACK. The lease includes IP, mask, gateway, DNS and lease time; client renews at 50% (T1) and rebinds at 87.5% (T2) of the lease.

### Q8. What are well-known, registered and ephemeral ports?
Well-known 0–1023 (system services, need privileges to bind on Unix), registered 1024–49151 (assigned by IANA to applications, e.g., 3306 MySQL), dynamic/ephemeral 49152–65535 (temporary client ports, OS-specific ranges vary).

### Q9. What is the difference between TFTP and FTP?
| Feature | FTP | TFTP |
|---|---|---|
| Transport | TCP 20/21 | UDP 69 |
| Authentication | Username/password | None |
| Commands | Listing, rename, delete, etc. | Only read/write files |
| Use | General file transfer | PXE boot, firmware, router configs |

### Q10. How does SNMP work?
An SNMP manager (NMS) polls agents on devices with GET/GETNEXT/GETBULK and changes settings with SET (UDP 161). Agents send unsolicited TRAP/INFORM notifications to the manager (UDP 162). Data is stored in a MIB, each item identified by an OID. SNMPv3 adds authentication and encryption; v1/v2c use plaintext community strings.

## Advanced

### Q11. Users can reach websites by IP but not by name. Diagnose.
DNS issue. Check the configured DNS server (`ipconfig /all`), test with `nslookup example.com` and against another resolver (`nslookup example.com 8.8.8.8`), check if UDP/TCP 53 is blocked by a firewall, flush the cache (`ipconfig /flushdns`), and check the hosts file.

### Q12. A new PC gets a 169.254.x.x address. What happened?
That is an APIPA (link-local) address: the client got no DHCP reply. Check physical link/VLAN, DHCP server status and scope exhaustion, DHCP relay (ip helper-address) if the server is on another subnet, and firewall rules for UDP 67/68.

### Q13. How would you secure legacy protocols in an enterprise?
Replace Telnet with SSH, FTP with SFTP/FTPS, HTTP with HTTPS (plus HSTS), POP3/IMAP with their TLS ports 995/993, SMTP with STARTTLS/implicit TLS, SNMPv1/v2c with SNMPv3, and restrict management protocols to a management VLAN via ACLs.

### Q14. Why is NTP important for network security and operations?
Certificates and Kerberos (5-minute default skew) depend on correct time; log correlation across devices requires synchronised clocks; TOTP MFA and scheduled jobs also depend on it. Use internal NTP servers synced to reliable stratum-1/2 sources and authenticate NTP where possible.
