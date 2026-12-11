# How Email Works

> Application Layer (OSI Layer 7) · Topic 13

## Definition

Email is an **asynchronous, store-and-forward** messaging system. Messages are **pushed** between servers using **SMTP** (Simple Mail Transfer Protocol, RFC 5321) and **pulled** by recipients from their mailbox using **IMAP** (RFC 9051) or **POP3** (RFC 1939). Message format is defined by **RFC 5322** (headers + body) and extended by **MIME** (RFC 2045–2049) for attachments and non-ASCII content.

### Components

| Component | Role | Examples |
|-----------|------|----------|
| MUA (Mail User Agent) | Client used to compose/read mail | Outlook, Thunderbird, Apple Mail, Gmail web UI |
| MSA (Mail Submission Agent) | Accepts mail from authenticated users | Port 587 (STARTTLS) or 465 (implicit TLS) |
| MTA (Mail Transfer Agent) | Relays mail between servers using SMTP | Postfix, Exim, Sendmail, Microsoft Exchange |
| MDA (Mail Delivery Agent) | Stores mail into the recipient mailbox, applies filters | Dovecot LDA, procmail |
| Mailbox / message store | Where messages wait | Maildir, mbox, Exchange database |
| Access server | Serves mailbox to MUA | IMAP/POP3 server (Dovecot) |

### Ports

| Protocol | Port | Use |
|----------|------|-----|
| SMTP | 25 | Server-to-server relay (MTA to MTA) |
| SMTP submission | 587 | Client to server, STARTTLS + AUTH (RFC 6409) |
| SMTPS | 465 | Submission over implicit TLS (RFC 8314) |
| POP3 / POP3S | 110 / 995 | Download mailbox |
| IMAP / IMAPS | 143 / 993 | Synchronised mailbox access |

## How it works

Alice (`alice@gmail.com`) emails Bob (`bob@example.com`):

1. **Compose**: Alice writes the message in her MUA.
2. **Submission**: MUA connects to the **MSA** `smtp.gmail.com:587`, upgrades with STARTTLS, authenticates (SMTP AUTH), and sends the message.
3. **Queue**: Gmail's **MTA** queues the message for `example.com`.
4. **DNS MX lookup**: MTA queries DNS for the **MX records** of `example.com` (e.g. `10 mx1.example.com`, `20 mx2.example.com`; lower preference number = higher priority), then resolves the chosen host's A/AAAA record.
5. **Relay**: Sending MTA connects to `mx1.example.com:25` and runs the SMTP dialogue: `EHLO`, `STARTTLS`, `MAIL FROM:<alice@gmail.com>`, `RCPT TO:<bob@example.com>`, `DATA`, message, `.`, `QUIT`.
6. **Checks**: Receiving MTA verifies SPF, DKIM, DMARC, spam/virus filters, and replies `250 OK` (accepted) or an error code.
7. **Delivery**: The **MDA** files the message into Bob's mailbox (Inbox or Spam folder).
8. **Retrieval**: Bob's MUA fetches it using **IMAP** (keeps mail on server, syncs across devices) or **POP3** (downloads, often deletes from server). Webmail users read via HTTPS, and the web app talks to the store internally.

If the receiving server is down, the sender MTA retries with backoff for several days (commonly up to 4–5 days) before bouncing.

### SMTP session example

```text
S: 220 mx1.example.com ESMTP
C: EHLO mail.gmail.com
S: 250-mx1.example.com Hello  250-STARTTLS  250 SIZE 52428800
C: STARTTLS
S: 220 Ready to start TLS
   (TLS handshake, EHLO again)
C: MAIL FROM:<alice@gmail.com>
S: 250 OK
C: RCPT TO:<bob@example.com>
S: 250 OK
C: DATA
S: 354 End data with <CR><LF>.<CR><LF>
C: (headers, blank line, body) then a line with a single dot
S: 250 OK queued as 4ABC123
C: QUIT
S: 221 Bye
```

## Key concepts / types

### Email structure

- **Envelope** (SMTP `MAIL FROM` / `RCPT TO`): used for routing and bounces; can differ from the visible headers (that is how BCC works).
- **Headers** (RFC 5322): `From`, `To`, `Cc`, `Subject`, `Date`, `Message-ID`, `Reply-To`, `Received` (one added by each hop, read bottom-up to trace path), `Return-Path`, `DKIM-Signature`, `Authentication-Results`.
- **Blank line**, then **body**.
- **MIME**: `MIME-Version: 1.0`, `Content-Type` (`text/plain`, `text/html`, `multipart/mixed` for attachments, `multipart/alternative` for text + HTML), `Content-Transfer-Encoding` (`base64`, `quoted-printable`), boundaries between parts.

### IMAP vs POP3

| Feature | IMAP | POP3 |
|---------|------|------|
| Storage | Mail stays on server | Downloaded to device (optionally deleted) |
| Multi-device sync | Yes (folders, read flags) | Poor |
| Folders on server | Yes | No (Inbox only) |
| Offline | Cached copy | Full local copy |
| Server storage need | High | Low |

### Email authentication

| Mechanism | What it does | DNS record |
|-----------|--------------|------------|
| SPF (RFC 7208) | Lists IPs/servers allowed to send for a domain; checks envelope `MAIL FROM` domain | TXT: `v=spf1 include:_spf.google.com -all` |
| DKIM (RFC 6376) | Sending server signs headers/body with a private key; receiver verifies with public key | TXT at `selector._domainkey.example.com` |
| DMARC (RFC 7489) | Policy requiring SPF or DKIM to pass **and align** with the visible `From` domain; tells receivers what to do and where to report | TXT at `_dmarc.example.com`: `v=DMARC1; p=reject; rua=mailto:dmarc@example.com` |

DMARC policies: `p=none` (monitor), `p=quarantine` (spam folder), `p=reject` (refuse). Since 2024, Gmail and Yahoo require SPF, DKIM and DMARC for bulk senders.

Other: **MTA-STS** / **DANE** enforce TLS between servers; **ARC** preserves authentication through forwarders; **BIMI** shows brand logos.

### Bounce messages

A **bounce / NDR (Non-Delivery Report / DSN, RFC 3464)** is generated when mail cannot be delivered and is sent to the envelope sender (`Return-Path`).

| Type | SMTP code | Meaning | Examples |
|------|-----------|---------|----------|
| Hard bounce | 5xx (permanent) | Will never succeed | `550 5.1.1 User unknown`, domain does not exist, DMARC reject |
| Soft bounce | 4xx (temporary) | Retry later | `452 Mailbox full`, `421 Service unavailable`, greylisting |

**Backscatter**: bounces sent to forged sender addresses by misconfigured servers; avoid by rejecting during the SMTP session instead of accepting and bouncing later.

## Real-world example

A company moves to Google Workspace: it changes the domain's **MX** records to Google's mail servers, publishes **SPF** `include:_spf.google.com`, enables **DKIM** signing and publishes the key, then adds **DMARC** `p=none` with reports, moving to `p=quarantine`/`p=reject` once all legitimate senders (marketing tool, CRM) are aligned. Users access mail via Gmail web (HTTPS) or IMAP on 993.

## Key points to remember

- SMTP pushes (25 server-to-server, 587/465 submission); IMAP (143/993) and POP3 (110/995) pull.
- Flow: MUA → MSA → MTA → DNS MX → recipient MTA → MDA → mailbox → MUA.
- MX record: lower preference value = tried first.
- Envelope vs header addresses differ (BCC, mailing lists, spoofing).
- `Received` headers trace the path; read bottom to top.
- MIME enables attachments, HTML, Unicode (base64, quoted-printable).
- SPF = who may send, DKIM = signature, DMARC = alignment + policy + reporting.
- 5xx = hard bounce, 4xx = soft bounce (retry).

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
