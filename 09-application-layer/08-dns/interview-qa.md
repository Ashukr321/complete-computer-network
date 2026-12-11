# DNS — Interview Questions & Answers

## Basic

### Q1. What is DNS and why do we need it?
DNS is a distributed hierarchical database that translates domain names to IP addresses (and stores mail, text and other records). Humans use names, routers use IPs, and IPs change, so DNS decouples the two.

### Q2. Which port and protocol does DNS use?
Port **53**. **UDP** for normal queries because they are small and fast. **TCP** for zone transfers (AXFR/IXFR) and when a response is truncated (TC bit). DoT uses TCP 853, DoH uses 443.

### Q3. Difference between A, AAAA and CNAME records?
A maps a name to an IPv4 address, AAAA to an IPv6 address. CNAME makes a name an alias of another name; the resolver then looks up the target's A/AAAA.

### Q4. What is an MX record?
It names the mail servers for a domain with a preference number; lower value is tried first. Example: `example.com. MX 10 mx1.example.com.` and `MX 20 mx2.example.com.` (backup).

### Q5. What is TTL in DNS?
Time To Live in seconds: how long resolvers may cache a record. Higher TTL means fewer lookups but slower updates; lower TTL allows quick changes/failover.

## Intermediate

### Q6. Explain the DNS hierarchy.
Root (`.`) -> TLDs (`com`, `org`, `in`) -> second-level domains (`example.com`) -> subdomains (`www.example.com`). Each level delegates to the next with NS records, so no single server holds everything.

### Q7. Forward vs reverse DNS lookup?
Forward: name -> IP using A/AAAA. Reverse: IP -> name using PTR records in `in-addr.arpa` (IPv4) or `ip6.arpa` (IPv6) with the address reversed, e.g. `8.8.8.8` -> `8.8.8.8.in-addr.arpa` -> `dns.google`. Reverse zones are controlled by the IP block owner.

### Q8. What is an SOA record and what does it contain?
Start of Authority, one per zone: primary name server, admin email, **serial** number (secondaries compare it to decide on zone transfer), refresh, retry, expire timers, and the negative-caching TTL.

### Q9. Recursive vs iterative query?
Recursive: the client asks the resolver for the final answer and the resolver does all the work. Iterative: the server returns the best it knows (a referral) and the asker continues. Stub -> resolver is recursive, resolver -> root/TLD/authoritative is iterative.

### Q10. Why can't you put a CNAME at the zone apex?
A CNAME cannot coexist with other records at the same name, but the apex must have SOA and NS records. Providers work around this with ALIAS/ANAME or CNAME flattening, which resolve the target and return A records.

## Advanced

### Q11. You changed an A record but some users still reach the old server. Why and how to handle it?
Resolvers and clients cached the old record until its TTL expires; some resolvers ignore TTL or clamp it. Best practice: lower TTL (e.g. to 60 s) a day before the change, switch, keep the old server serving during the overlap, then raise TTL. Locally: `ipconfig /flushdns`, check with `dig @8.8.8.8` vs the authoritative server.

### Q12. When does DNS switch from UDP to TCP?
When the answer does not fit the UDP payload (512 bytes classic, or the EDNS0 buffer size) the server sets the TC bit and the client retries over TCP. Also for zone transfers and often for DNSSEC-heavy responses. Firewalls blocking TCP 53 therefore cause intermittent failures.

### Q13. What is DNS cache poisoning and how is it prevented?
An attacker injects forged responses so a resolver caches a wrong IP (e.g. Kaminsky attack). Mitigations: randomized source port and transaction ID, 0x20 case randomization, **DNSSEC** (signed records validated by resolvers), and restricting open recursion.

### Q14. A site works by IP but not by name. How do you troubleshoot?
- `nslookup`/`dig` the name: NXDOMAIN, SERVFAIL or timeout?
- Query a different resolver (`dig @1.1.1.1`) and the authoritative NS directly (`dig +trace`).
- Check local `hosts` file, OS DNS settings (from DHCP), firewall on UDP/TCP 53, and flush caches.
- SERVFAIL can mean DNSSEC validation failure or lame delegation.

### Q15. How do CDNs and load balancing use DNS?
Authoritative servers return different answers based on resolver location (GeoDNS / EDNS Client Subnet), health checks, or round-robin over multiple A records, often with short TTLs. A CNAME usually points the customer name to the CDN's name.
