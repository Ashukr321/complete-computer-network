# SMTP (Simple Mail Transfer Protocol)

> Application Layer (OSI Layer 7) · Topic 14

## Definition

**SMTP** is the application-layer protocol for **sending** and **relaying** email between mail servers, and for submitting mail from a client to its outgoing server. It is a text-based, command/response protocol that runs over **TCP**. It is defined in **RFC 5321** (the message format itself is RFC 5322).

SMTP is a **push** protocol: the sender pushes the message toward the recipient's server. Retrieving mail from a mailbox is done by **pull** protocols: **POP3** (port 110/995) or **IMAP** (port 143/993).

## Email system components

| Component | Full form | Role | Examples |
|-----------|-----------|------|----------|
| **MUA** | Mail User Agent | The email client the user reads/writes mail in | Outlook, Thunderbird, Gmail web UI |
| **MSA** | Mail Submission Agent | Accepts mail from an authenticated MUA (port 587/465) | Postfix submission service |
| **MTA** | Mail Transfer Agent | Relays mail server-to-server using SMTP (port 25) | Postfix, Exim, Sendmail, Exchange |
| **MDA** | Mail Delivery Agent | Stores the message into the recipient's mailbox | Dovecot LDA, procmail |
| **MRA / access server** | Mail Retrieval | Serves mailbox to the recipient's MUA via POP3/IMAP | Dovecot, Courier |

## How it works (step-by-step)

1. Alice writes an email in her **MUA** and clicks Send.
2. The MUA opens a TCP connection to her provider's **MSA** on **port 587** (or 465 implicit TLS), upgrades with **STARTTLS**, and authenticates with `AUTH`.
3. The MSA hands the message to the outgoing **MTA**.
4. The MTA does a **DNS MX lookup** for the recipient's domain (e.g. `bob@example.org` -> MX of `example.org`).
5. The MTA opens a TCP connection to the recipient's MTA on **port 25** and runs an SMTP session (EHLO, MAIL FROM, RCPT TO, DATA, QUIT).
6. The receiving MTA checks **SPF/DKIM/DMARC**, spam filters, then passes the message to the **MDA**, which stores it in Bob's mailbox.
7. Bob's MUA **pulls** the message using **IMAP** or **POP3**.

If the receiving server is unreachable, the sending MTA **queues** the mail and retries (typically for up to ~5 days) before sending a bounce (NDR).

## Ports

| Port | Use | Security |
|------|-----|----------|
| **25** | MTA-to-MTA relay | Plaintext, opportunistic STARTTLS. Often blocked outbound by ISPs |
| **587** | Message submission (MUA -> MSA), RFC 6409 | STARTTLS + SMTP AUTH required |
| **465** | Submission over implicit TLS (SMTPS), re-standardized by RFC 8314 | TLS from first byte |
| 2525 | Unofficial alternate submission port | Used by some providers when 587 is blocked |

## SMTP commands

| Command | Purpose |
|---------|---------|
| `HELO domain` | Identify client (original SMTP) |
| `EHLO domain` | Extended HELO (ESMTP); server replies with supported extensions (SIZE, STARTTLS, AUTH, 8BITMIME, PIPELINING) |
| `STARTTLS` | Upgrade the current plaintext connection to TLS (RFC 3207) |
| `AUTH PLAIN/LOGIN` | Authenticate the user (RFC 4954) |
| `MAIL FROM:<addr>` | Envelope sender (return path for bounces) |
| `RCPT TO:<addr>` | Envelope recipient; repeat once per recipient |
| `DATA` | Start message content (headers + body); end with a line containing only `.` |
| `RSET` | Abort current transaction |
| `VRFY` / `EXPN` | Verify user / expand list (usually disabled for security) |
| `NOOP` | Keep-alive, no operation |
| `QUIT` | Close the session |

## Reply codes

Three-digit codes; the first digit gives the class.

| Class | Meaning | Common codes |
|-------|---------|--------------|
| **2xx** | Success | `220` service ready, `221` closing, `250` OK, `235` auth successful |
| **3xx** | Intermediate, send more | `354` start mail input, end with `<CRLF>.<CRLF>` |
| **4xx** | Transient failure, retry later | `421` service not available, `450` mailbox busy, `451` local error (greylisting) |
| **5xx** | Permanent failure | `500` syntax error, `530` auth required, `550` mailbox unavailable / rejected, `554` transaction failed |

## Envelope vs header

- **Envelope** (`MAIL FROM`, `RCPT TO`) is what SMTP servers use to route mail.
- **Headers** (`From:`, `To:`, `Cc:`, `Subject:`) are inside DATA, shown to the user.
- They can differ. This is how **Bcc** works (recipient in RCPT TO, not in headers) and also how spoofing works, hence SPF/DKIM/DMARC.

## Email authentication (anti-spoofing)

| Mechanism | What it checks | Where published |
|-----------|----------------|-----------------|
| **SPF** (RFC 7208) | Is the sending IP authorized to send for the envelope `MAIL FROM` domain? | DNS TXT: `v=spf1 ip4:203.0.113.0/24 include:_spf.google.com -all` |
| **DKIM** (RFC 6376) | Cryptographic signature over headers/body; proves domain signed it and it was not altered | DNS TXT at `selector._domainkey.example.com` (public key) |
| **DMARC** (RFC 7489) | Policy tying SPF/DKIM to the visible `From:` domain (alignment); what to do on failure; reporting | DNS TXT at `_dmarc.example.com`: `v=DMARC1; p=reject; rua=mailto:...` |

Related: **MTA-STS** (RFC 8461) and **DANE** enforce TLS between MTAs; **BIMI** shows brand logos.

## SMTP push vs POP3/IMAP pull

| Feature | SMTP | POP3 | IMAP |
|---------|------|------|------|
| Direction | Push (send) | Pull (retrieve) | Pull (retrieve/sync) |
| Ports | 25, 587, 465 | 110, 995 (TLS) | 143, 993 (TLS) |
| Mail stays on server | N/A | Usually downloaded and deleted | Yes, synced across devices |
| Folders / flags | No | No | Yes |

## Real-world example

Sending from Gmail to an Outlook.com user: your phone's mail app submits to `smtp.gmail.com:587` with OAuth/app password, Google's MTA looks up MX for `outlook.com`, connects to `*.mail.protection.outlook.com:25`, negotiates STARTTLS, delivers. Microsoft checks Gmail's SPF, DKIM signature and DMARC policy, then stores it. The recipient's Outlook app syncs via IMAP/Exchange.

Test manually:
```
openssl s_client -starttls smtp -connect smtp.gmail.com:587
nslookup -type=mx gmail.com
```

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Simple, text-based, universally supported | No built-in authentication of sender (spoofing) |
| Store-and-forward with retries makes delivery robust | Plaintext by default; TLS is opportunistic on port 25 |
| Extensible via ESMTP (EHLO extensions) | Originally 7-bit ASCII only (MIME needed for attachments) |
| Decentralized: any domain can run a server | Spam and open relays are a constant problem |

## Key points to remember

- SMTP = sending/relaying, **push**, TCP, RFC 5321. POP3/IMAP = retrieving, **pull**.
- Ports: **25** relay, **587** submission (STARTTLS), **465** implicit TLS.
- Session order: `220` greeting -> `EHLO` -> (`STARTTLS`, `AUTH`) -> `MAIL FROM` -> `RCPT TO` -> `DATA` -> `354` -> body -> `.` -> `250` -> `QUIT` -> `221`.
- Reply code classes: 2xx ok, 3xx continue, 4xx temporary (retry), 5xx permanent (bounce).
- Recipient server is found with a **DNS MX** lookup.
- Envelope addresses differ from header addresses; Bcc relies on this.
- **SPF** = which IPs may send, **DKIM** = signature, **DMARC** = alignment + policy + reports.
- Attachments use **MIME** (Base64) because SMTP was designed for 7-bit text.
- An **open relay** accepts mail from anyone to anyone and gets blacklisted.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
