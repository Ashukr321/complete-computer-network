# How Email Works — Interview Questions & Answers

## Basic

### Q1. Which protocols are used in email?
SMTP to send and relay (25 server-to-server, 587/465 submission), IMAP (143/993) or POP3 (110/995) to retrieve, DNS (MX records) to find the recipient's mail server, and HTTPS for webmail.

### Q2. What are MUA, MTA and MDA?
- MUA: user's mail client (Outlook, Gmail UI).
- MTA: server relaying mail via SMTP (Postfix, Exchange).
- MDA: delivers the message into the recipient's mailbox.
Also MSA: accepts authenticated submissions from MUAs on port 587.

### Q3. What is an MX record?
A DNS record naming the mail servers for a domain with a preference value, e.g. `example.com. MX 10 mx1.example.com.` Lower values are tried first; equal values share load.

### Q4. Difference between IMAP and POP3?
IMAP keeps mail on the server and syncs folders and read status across devices. POP3 downloads mail to one device and usually deletes it from the server. IMAP suits multi-device use.

### Q5. What is MIME?
Multipurpose Internet Mail Extensions: allows non-ASCII text, HTML, and attachments in email via `Content-Type`, multipart boundaries and encodings like base64 and quoted-printable, since SMTP was originally 7-bit ASCII.

## Intermediate

### Q6. Walk through what happens when you send an email to someone at another domain.
MUA submits to MSA on 587 with TLS and AUTH → sending MTA queues it → DNS MX lookup for recipient domain → SMTP connection to recipient MX on port 25 (STARTTLS) → MAIL FROM, RCPT TO, DATA → receiver checks SPF/DKIM/DMARC and spam → MDA stores in mailbox → recipient reads via IMAP/POP3/webmail.

### Q7. Why does submission use port 587 instead of 25?
Port 25 is for unauthenticated server-to-server relay, and many ISPs block outbound 25 from home networks to stop spam bots. Port 587 requires authentication and supports STARTTLS policies (RFC 6409). Port 465 is submission with implicit TLS.

### Q8. Explain SPF, DKIM and DMARC.
- SPF: DNS TXT listing authorised sending IPs for the envelope domain.
- DKIM: cryptographic signature over headers/body, public key in DNS.
- DMARC: requires SPF or DKIM pass with domain alignment to the visible From, sets policy (none/quarantine/reject), and provides aggregate reports.

### Q9. What is the difference between envelope sender and header From?
The envelope `MAIL FROM` (Return-Path) is used by SMTP for routing and bounces; the header `From` is what users see. They can differ legitimately (mailing lists, ESPs) and are abused in spoofing, which is why DMARC checks alignment.

### Q10. What is a hard bounce vs soft bounce?
Hard bounce: permanent 5xx failure (user does not exist, domain invalid, policy reject); do not retry. Soft bounce: temporary 4xx failure (mailbox full, server busy, greylisting); sender MTA retries for days before giving up.

## Advanced

### Q11. Emails from your company's marketing platform land in spam. How do you investigate?
Check headers `Authentication-Results` for SPF/DKIM/DMARC results; ensure the platform's servers are in SPF (and under the 10-DNS-lookup limit), DKIM signs with your domain (aligned), DMARC passes; check IP/domain reputation and blocklists, PTR/reverse DNS, content and unsubscribe headers (List-Unsubscribe), and complaint rates via postmaster tools.

### Q12. How does the sending server pick a mail server if the primary MX is down?
It tries MX hosts in order of preference; if `mx1` (10) refuses or times out, it tries `mx2` (20). If no MX exists, it falls back to the domain's A/AAAA record (implicit MX). If all fail, it queues and retries with backoff, eventually bouncing (typically after about 4–5 days).

### Q13. How do you trace the path an email took?
Read the `Received:` headers from bottom (first hop) to top (last hop); each shows from/by hosts, IPs, TLS usage and timestamps. Time gaps reveal delays; the bottom entries reveal the originating server (useful for phishing analysis, though bottom headers can be forged).

### Q14. Is email encrypted in transit? End to end?
Hop-by-hop TLS (STARTTLS, implicit TLS) protects each connection, but opportunistic STARTTLS can be stripped; MTA-STS or DANE enforce it. Messages are stored readable on servers. End-to-end encryption requires S/MIME or PGP, where only the recipient's private key can decrypt.

### Q15. Design the DNS records needed for a new domain `acme.io` using a hosted mail provider.
- `MX 10 mx1.provider.com.` and `MX 20 mx2.provider.com.`
- SPF TXT: `v=spf1 include:spf.provider.com -all`
- DKIM TXT at `selector1._domainkey.acme.io` with provider's public key
- DMARC TXT at `_dmarc.acme.io`: `v=DMARC1; p=none; rua=mailto:dmarc@acme.io`, tightening to reject later
- Optional: MTA-STS (`_mta-sts` TXT + policy file), TLS-RPT, autodiscover/autoconfig CNAMEs.
