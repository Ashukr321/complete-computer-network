# SMTP — Interview Questions & Answers

## Basic

### Q1. What is SMTP and which layer/transport does it use?
SMTP (Simple Mail Transfer Protocol, RFC 5321) is an application-layer protocol used to send and relay email. It runs over TCP for reliable delivery, on port 25 (server relay), 587 (submission) or 465 (implicit TLS).

### Q2. Why is SMTP called a push protocol?
The sender initiates the connection and pushes the message to the next server toward the recipient. The recipient does not request it. Retrieval from a mailbox is done by pull protocols (POP3, IMAP), where the client asks the server for messages.

### Q3. What are MUA, MTA and MDA?
- **MUA**: the email client (Outlook, Thunderbird).
- **MTA**: server that relays mail between domains using SMTP (Postfix, Exim).
- **MDA**: delivers the accepted message into the local mailbox (Dovecot LDA).
- Also **MSA**: accepts authenticated submissions from MUAs on port 587.

### Q4. List the basic SMTP commands in order.
`EHLO/HELO` -> (`STARTTLS`, `AUTH`) -> `MAIL FROM` -> `RCPT TO` (one or more) -> `DATA` -> message ending with a line containing a single `.` -> `QUIT`. `RSET` aborts, `NOOP` keeps alive.

### Q5. Difference between SMTP, POP3 and IMAP?
| | SMTP | POP3 | IMAP |
|---|---|---|---|
| Purpose | Send | Download | Sync/manage on server |
| Ports | 25/587/465 | 110/995 | 143/993 |
| Multi-device | N/A | Poor | Good |

## Intermediate

### Q6. What is the difference between HELO and EHLO?
HELO is the original greeting. EHLO (Extended SMTP) makes the server list its supported extensions such as STARTTLS, AUTH, SIZE, 8BITMIME, PIPELINING. Clients send EHLO first and fall back to HELO if it is rejected.

### Q7. Explain port 25 vs 587 vs 465.
- **25**: MTA-to-MTA relay; many ISPs block outbound 25 from residential users to stop spam bots.
- **587**: client submission; requires AUTH and normally STARTTLS.
- **465**: submission with TLS from the first byte (implicit TLS), recommended again by RFC 8314.

### Q8. What do SMTP reply code classes mean?
2xx success (250 OK), 3xx intermediate (354 send data), 4xx transient failure so the sender queues and retries (421, 450, 451), 5xx permanent failure so the sender bounces (550 mailbox unavailable, 554).

### Q9. What is STARTTLS and what is its weakness?
STARTTLS upgrades an existing plaintext SMTP connection to TLS. Weakness: an active attacker can strip the `STARTTLS` capability from the EHLO response (downgrade attack), so mail goes in plaintext. Mitigations: implicit TLS (465) for submission, MTA-STS or DANE for server-to-server.

### Q10. How does an MTA know where to deliver mail for a domain?
It queries DNS for the domain's **MX** records, picks the lowest preference value first, resolves that host's A/AAAA record and connects on port 25. If no MX exists, it falls back to the domain's A/AAAA record (implicit MX).

## Advanced

### Q11. Explain SPF, DKIM and DMARC and how they work together.
- **SPF**: TXT record listing IPs allowed to send for the envelope-from domain.
- **DKIM**: sending server signs selected headers and body; receiver verifies with the public key in DNS (`selector._domainkey`).
- **DMARC**: requires SPF or DKIM to pass **and align** with the visible `From:` domain; publishes a policy (`none`, `quarantine`, `reject`) and reporting addresses.
SPF breaks on forwarding; DKIM survives forwarding unless the message is modified, so DMARC uses either.

### Q12. Emails from your company's app land in spam at Gmail. How do you troubleshoot?
- Check SPF includes the app's sending IP/provider; verify DKIM signing and DMARC alignment (view "Show original" in Gmail).
- Check the IP/domain against blocklists (Spamhaus), PTR (reverse DNS) matches HELO name.
- Use TLS, consistent From domain, unsubscribe headers, low complaint rate, warm up new IPs.

### Q13. A user reports "550 5.7.1 Relaying denied". What does it mean?
The server refused to relay because the client is not authenticated and the recipient is not a local domain. Fix: authenticate (`AUTH`) on port 587, or send to the correct server. Servers deny relay to avoid being an open relay.

### Q14. How does Bcc work if SMTP has no Bcc command?
The MUA adds Bcc addresses as extra `RCPT TO` envelope recipients but omits them from the message headers. Each recipient server gets the same DATA, so others never see Bcc recipients.

### Q15. What happens if the recipient's mail server is down?
The sending MTA gets a connection failure or a 4xx reply, keeps the message in its queue and retries with backoff (e.g. every 15-30 minutes), trying lower-priority MX records too. After the queue lifetime (commonly 4-5 days) it sends a bounce (NDR) to the envelope sender. Backup MX servers can accept and hold mail meanwhile.
