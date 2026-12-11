# ICANN and Root Servers

> Application Layer (OSI Layer 7) · Topic 10

## Definition

**ICANN** (Internet Corporation for Assigned Names and Numbers) is a non-profit, multistakeholder organisation founded in **1998** (headquartered in Los Angeles) that **coordinates the Internet's unique identifiers**: domain names, IP addresses, AS numbers and protocol parameters, ensuring global uniqueness so the Internet works as one network.

The **root servers** are the authoritative name servers for the **DNS root zone** (`.`). They answer queries by pointing resolvers to the name servers of top-level domains (TLDs) such as `.com`, `.org`, `.in`.

## How it works

How identifier coordination flows:

1. **ICANN** sets policy through its supporting organisations (GNSO for gTLDs, ccNSO for country codes, ASO for addresses) and advisory committees (GAC, SSAC, RSSAC, ALAC).
2. **IANA functions**, performed by **PTI** (Public Technical Identifiers, an ICANN affiliate since the 2016 IANA stewardship transition from the US government/NTIA), maintain:
   - the **DNS root zone** (which TLDs exist, their name servers and DNSSEC DS records),
   - **number resources**: large blocks of IPv4/IPv6 addresses and ASNs allocated to the five RIRs,
   - **protocol parameter registries** (port numbers, protocol numbers, MIME types, etc., per IETF instructions).
3. The **Root Zone Maintainer** (Verisign) publishes the root zone file, which is distributed to all 13 root server identities.
4. **RIRs** allocate address blocks to ISPs/LIRs, which assign them to customers.
5. **Registries** run TLDs; ICANN-accredited **registrars** sell domain names to **registrants**.

### DNS resolution using the root

1. A user looks up `www.example.com`; the recursive resolver has no cached data.
2. Resolver queries a **root server** (it knows root addresses from its built-in **root hints** file).
3. Root replies with a **referral**: the name servers for `.com` (gTLD servers).
4. Resolver queries a `.com` server, gets a referral to `example.com`'s authoritative servers.
5. Resolver queries the authoritative server and gets the A/AAAA record.
6. Answers are cached by TTL; TLD referrals are cached for 2 days typically, so root servers are queried rarely.

## Key concepts / types

### ICANN's roles

- Coordinates the **DNS**: introduces new **gTLDs** (e.g. the 2012 New gTLD Program added over 1,200 like `.app`, `.shop`), manages policy for existing gTLDs (`.com`, `.org`, `.net`).
- **Accredits registrars** and contracts with **gTLD registries** (Registry Agreements, Registrar Accreditation Agreements).
- Runs the **UDRP** (Uniform Domain-Name Dispute-Resolution Policy) for trademark disputes.
- Oversees WHOIS/RDAP registration data policy.
- Operates **L-root**.
- ccTLDs (`.in`, `.uk`) are run by national managers under local policy; ICANN/IANA only maintains their root zone entries.

ICANN does **not** control content on the Internet, does not operate most root servers, and does not register domains directly to the public.

### Regional Internet Registries (RIRs)

| RIR | Region | Founded |
|-----|--------|---------|
| ARIN | USA, Canada, parts of Caribbean, Antarctica | 1997 |
| RIPE NCC | Europe, Middle East, Central Asia | 1992 |
| APNIC | Asia-Pacific (incl. India) | 1993 |
| LACNIC | Latin America and parts of Caribbean | 2002 |
| AFRINIC | Africa | 2005 |

Hierarchy: **IANA → RIR → NIR/LIR (ISP) → end user**. IANA's free IPv4 pool was exhausted in February 2011; RIRs have since run out of general IPv4 pools too.

### Registry vs Registrar vs Registrant

| Term | Who | Role | Example |
|------|-----|------|---------|
| Registry (operator) | Runs the database and authoritative servers for a TLD | Wholesale; maintains zone | Verisign (`.com`, `.net`), Public Interest Registry (`.org`), NIXI (`.in`) |
| Registrar | ICANN-accredited retailer | Sells/registers domains, talks to the registry via EPP | GoDaddy, Namecheap, Cloudflare Registrar |
| Registrant | The person/organisation holding the domain | Pays, controls DNS records, renews | You, owning `myblog.com` |
| Reseller | Sells on behalf of a registrar | Optional middle layer | Hosting companies |

### The 13 root server identities

There are **13 named root server identities** (`a` to `m.root-servers.net`), operated by **12 independent organisations** (Verisign operates two: A and J). Each identity is not a single machine; via **anycast** they are served by **over 1,900 instances** worldwide (the count grows yearly; see root-servers.org).

| Letter | Operator | IPv4 |
|--------|----------|------|
| A | Verisign | 198.41.0.4 |
| B | USC-ISI (University of Southern California, Information Sciences Institute) | 170.247.170.2 |
| C | Cogent Communications | 192.33.4.12 |
| D | University of Maryland | 199.7.91.13 |
| E | NASA Ames Research Center | 192.203.230.10 |
| F | Internet Systems Consortium (ISC) | 192.5.5.241 |
| G | US Department of Defense (DISA) | 192.112.36.4 |
| H | US Army Research Lab | 198.97.190.53 |
| I | Netnod | 192.36.148.17 |
| J | Verisign | 192.58.128.30 |
| K | RIPE NCC | 193.0.14.129 |
| L | ICANN | 199.7.83.42 |
| M | WIDE Project | 202.12.27.33 |

Every identity also has an IPv6 address. (B-root changed its IPv4 address in November 2023.)

### Why exactly 13?

Historically, a DNS response over UDP was limited to **512 bytes** (RFC 1035). The priming response listing root server names and IPv4 addresses could fit only about 13 entries. Anycast removed the need for more identities.

### Anycast

The same IP address is announced via BGP from many locations; routers deliver each query to the topologically nearest instance. Benefits: low latency, load distribution, and **DDoS resilience** (attack traffic is absorbed by many sites). Root servers have survived large DDoS attacks (e.g. 2015) without user-visible outages, thanks to anycast and caching.

### Root zone facts

- About 1,500 TLDs in the root zone (gTLDs, ccTLDs, IDN TLDs).
- Signed with **DNSSEC** since 2010; the root **KSK** was rolled in 2018. The trust anchor is held by IANA in key-signing ceremonies.
- Root servers answer only with referrals for TLDs, not end-host records.
- Official information: [root-servers.org](https://root-servers.org/), [ICANN](https://www.icann.org/), [IANA root zone database](https://www.iana.org/domains/root/db).

## Real-world example

A startup registers `acme.app` through Namecheap (**registrar**). Namecheap submits it via EPP to Google Registry (**registry** for `.app`, contracted with ICANN). The startup is the **registrant**. When a user in Mumbai resolves `acme.app`, the resolver may query a local anycast instance of the root (e.g. an I-root or L-root node in India), get the `.app` TLD servers, then Google's TLD servers refer it to Cloudflare DNS (the authoritative servers the startup configured).

## Key points to remember

- ICANN (1998): coordinates names, numbers and protocol parameters; multistakeholder non-profit.
- IANA functions run by PTI: root zone, number resources to RIRs, protocol registries. US oversight ended in 2016.
- Five RIRs: ARIN, RIPE NCC, APNIC, LACNIC, AFRINIC.
- Registry runs a TLD, registrar sells names, registrant owns them.
- 13 root identities (a–m), 12 operators (Verisign runs A and J), 1,900+ anycast instances.
- 13 limit came from the 512-byte UDP DNS message size.
- Root servers return referrals to TLD servers; caching makes root queries rare.
- Root zone DNSSEC-signed since 2010.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
