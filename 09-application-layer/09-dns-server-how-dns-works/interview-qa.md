# DNS Server and How DNS Works — Interview Questions & Answers

## Basic

### Q1. What are the main types of DNS servers?
- **Recursive resolver**: receives the client query and finds the answer by querying other servers; caches results.
- **Root server**: top of the hierarchy, refers to TLD servers.
- **TLD server**: refers to the authoritative servers of a domain.
- **Authoritative server**: holds the zone and gives the final answer.
- Also: stub resolver (client side) and forwarders.

### Q2. How many root servers are there?
There are **13 root server identities** (A to M, `a.root-servers.net` to `m.root-servers.net`) run by 12 organizations, but each is replicated via **anycast** to many locations - well over a thousand physical instances worldwide.

### Q3. What port does DNS use?
UDP 53 for most queries; TCP 53 for zone transfers (AXFR/IXFR), truncated responses (TC flag) and large responses. DoT uses TCP 853, DoH uses TCP 443.

### Q4. What happens when you type www.example.com in a browser (DNS part)?
Browser cache -> OS cache/hosts file -> recursive resolver (cache) -> root (referral to `.com`) -> `.com` TLD (referral to `example.com` NS) -> authoritative server (A record) -> resolver caches and returns the IP -> browser connects.

### Q5. What is TTL in DNS?
Time To Live, in seconds, set by the zone owner on each record. It tells resolvers and clients how long they may cache the record. High TTL = fewer queries but slower changes; low TTL = faster changes but more load.

## Intermediate

### Q6. Recursive vs iterative query?
In a **recursive** query (client to resolver, RD=1) the server must return the final answer or an error. In an **iterative** query (resolver to root/TLD/authoritative) the server returns the best it has - usually a referral - and the resolver continues the search itself.

### Q7. What is the difference between an authoritative answer and a cached answer?
An authoritative answer comes directly from a server that hosts the zone (AA flag set). A cached (non-authoritative) answer comes from a resolver's cache - `nslookup` prints "Non-authoritative answer" in this case.

### Q8. What are glue records and why are they needed?
If `example.com`'s name server is `ns1.example.com`, a resolver cannot find the NS's IP without first resolving inside `example.com` - a circular dependency. The parent (`.com`) therefore includes the NS's A/AAAA record (glue) in the referral's additional section.

### Q9. Primary vs secondary DNS server?
The primary holds the editable master zone. Secondaries receive copies via zone transfer (AXFR full or IXFR incremental over TCP 53), triggered by NOTIFY messages and SOA serial number increases. Both are authoritative; secondaries add redundancy. Zone transfers should be restricted to known secondaries.

### Q10. What are DoH and DoT?
Encrypted DNS between client and resolver. **DoT** (RFC 7858) wraps DNS in TLS on TCP 853. **DoH** (RFC 8484) sends DNS inside HTTPS on 443, so it blends with web traffic. Both prevent eavesdropping and tampering on the local network, but the resolver still sees queries.

## Advanced

### Q11. What is DNS cache poisoning and how is it prevented?
An attacker injects forged responses into a resolver's cache so users are sent to a malicious IP. The Kaminsky attack (2008) made this practical by forcing many queries and racing forged answers. Mitigations: random 16-bit transaction IDs **plus source port randomization**, 0x20 case randomization, and ultimately **DNSSEC**, which cryptographically signs records so forged data fails validation.

### Q12. Explain DNSSEC's chain of trust.
Each zone signs its record sets (RRSIG) with its keys (DNSKEY). The parent zone publishes a DS record (hash of the child's key-signing key), itself signed by the parent. Validation starts from the root KSK trust anchor configured in the resolver and follows DS -> DNSKEY links down to the answer. A validated answer gets the AD flag; a broken chain returns SERVFAIL.

### Q13. You changed a website's A record but some users still reach the old server hours later. Why and what would you do?
Old answers are cached at resolvers, OS and browsers until their TTL expires (some resolvers or apps also ignore TTL). Fixes: lower the TTL (e.g. to 300 s) well before the change (at least one old TTL earlier), keep the old server running or redirecting during transition, flush local caches (`ipconfig /flushdns`), check with `dig @8.8.8.8` and `dig +trace` against the authoritative server.

### Q14. A domain suddenly fails to resolve with SERVFAIL from validating resolvers but works with `dig +cd`. What is wrong?
`+cd` (checking disabled) works, so the data exists but **DNSSEC validation fails** - likely expired RRSIG signatures, a KSK rollover where the DS in the parent no longer matches the DNSKEY, or a provider change without updating/removing the DS. Fix the signatures or update/remove the DS record at the registrar.

### Q15. How are root servers protected against DDoS and why is anycast important?
Each root identity's IP is announced via BGP from hundreds of locations (anycast); queries go to the nearest instance, so attack traffic is spread and absorbed locally, and a failed instance is simply withdrawn. Combined with heavy caching at resolvers (TLD NS records have long TTLs) and 12 independent operators with diverse software, the root has never been taken down globally.
