# ICANN and Root Servers — Interview Questions & Answers

## Basic

### Q1. What is ICANN?
The Internet Corporation for Assigned Names and Numbers, a non-profit multistakeholder organisation (founded 1998) that coordinates the Internet's unique identifiers: domain names (DNS root, gTLD policy, registrar accreditation), IP addresses and AS numbers, and protocol parameters.

### Q2. What is IANA?
The Internet Assigned Numbers Authority: the set of functions managing the DNS root zone, global IP/ASN pools allocated to RIRs, and protocol parameter registries (ports, protocol numbers). Performed by PTI, an ICANN affiliate.

### Q3. What are the five RIRs?
ARIN (North America), RIPE NCC (Europe, Middle East, Central Asia), APNIC (Asia-Pacific), LACNIC (Latin America and Caribbean), AFRINIC (Africa).

### Q4. How many root servers are there?
13 root server identities named a.root-servers.net to m.root-servers.net, run by 12 organisations, served by well over a thousand physical instances worldwide via anycast.

### Q5. What do root servers do?
They are authoritative for the root zone. For any query they return a referral to the name servers of the relevant TLD (e.g. `.com`), not the final answer.

## Intermediate

### Q6. Difference between registry, registrar and registrant?
- Registry: operates a TLD database and its name servers (Verisign for `.com`).
- Registrar: ICANN-accredited company that sells/registers domains via EPP (GoDaddy, Namecheap).
- Registrant: the domain holder.

### Q7. Why are there only 13 root server identities?
The original DNS limited UDP responses to 512 bytes. The priming response containing root names and IPv4 addresses could fit only about 13 entries. Anycast later allowed scaling to many instances without adding identities.

### Q8. What is anycast and why is it used for root servers?
One IP address is announced via BGP from many sites; queries go to the nearest instance. It reduces latency, spreads load and absorbs DDoS traffic across many locations.

### Q9. Which organisation runs two root identities?
Verisign operates both A-root and J-root. Others: B USC-ISI, C Cogent, D UMD, E NASA, F ISC, G DISA, H US Army Research Lab, I Netnod, K RIPE NCC, L ICANN, M WIDE.

### Q10. What was the 2016 IANA stewardship transition?
The US government (NTIA) ended its contractual oversight of the IANA functions; stewardship passed to the global multistakeholder community via ICANN, with PTI performing the functions and new accountability mechanisms.

## Advanced

### Q11. If all root servers went offline, would the Internet stop?
Not immediately. Resolvers cache TLD referrals (typically for 2 days by TTL) and many hosts' records, so most lookups continue. Over time, uncached TLD lookups and expiring caches would fail. Techniques like RFC 8806 (running a local copy of the root zone on resolvers) further reduce dependence.

### Q12. How does a resolver know the root servers' addresses initially?
From a built-in root hints file (`named.root`) published by IANA. At startup it sends a priming query (NS for `.`) to one listed address to obtain the current list, then caches it.

### Q13. How is the root zone protected against tampering?
It is DNSSEC-signed (since 2010). The root KSK, managed by IANA through public key-signing ceremonies, signs the ZSK, which signs the zone. Validating resolvers use the root trust anchor (KSK-2017) to verify the chain to TLDs and domains.

### Q14. Your company needs a new /22 IPv4 block and its own ASN in India. Whom do you contact and what is the chain?
APNIC (or India's NIR, IRINN under NIXI) or via an LIR/ISP. Chain: IANA → APNIC → IRINN/LIR → your organisation. IPv4 is exhausted, so you may get only a small block under final-pool policies or buy via transfer market; IPv6 and ASNs are readily available.

### Q15. A domain dispute arises over a trademarked `.com` name. Which ICANN mechanism applies?
The UDRP (Uniform Domain-Name Dispute-Resolution Policy), which all gTLD registrars must follow. The complainant files with a provider such as WIPO; they must prove the domain is confusingly similar, the registrant has no legitimate interest, and it was registered and used in bad faith. Remedy is transfer or cancellation.
