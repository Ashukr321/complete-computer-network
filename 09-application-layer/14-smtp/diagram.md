# SMTP — Diagrams

## 1. End-to-end mail flow

```mermaid
flowchart LR
    A["Alice MUA (Outlook)"] -->|"SMTP 587 + STARTTLS + AUTH"| B["MSA / Outgoing MTA (sender domain)"]
    B -->|"DNS MX query"| D["DNS"]
    B -->|"SMTP 25 (relay)"| C["Receiving MTA (recipient domain)"]
    C -->|"SPF DKIM DMARC checks"| C
    C --> E["MDA (stores in mailbox)"]
    E --> F["Mailbox store"]
    G["Bob MUA"] -->|"IMAP 993 or POP3 995 (pull)"| F
```
SMTP pushes mail from the sender to the recipient's server; the recipient pulls it with IMAP or POP3.

## 2. SMTP session

```mermaid
sequenceDiagram
    participant C as SendingMTA
    participant S as ReceivingMTA
    C->>S: TCP connect to port 25
    S-->>C: 220 mx.example.org ESMTP ready
    C->>S: EHLO mail.sender.com
    S-->>C: 250-STARTTLS, 250-SIZE, 250 PIPELINING
    C->>S: STARTTLS
    S-->>C: 220 Ready to start TLS
    Note over C,S: TLS handshake, then EHLO again
    C->>S: MAIL FROM:alice@sender.com
    S-->>C: 250 OK
    C->>S: RCPT TO:bob@example.org
    S-->>C: 250 OK
    C->>S: DATA
    S-->>C: 354 End data with dot on a line by itself
    C->>S: headers + body then a single dot line
    S-->>C: 250 OK queued as 12345
    C->>S: QUIT
    S-->>C: 221 Bye
```
A typical ESMTP session with STARTTLS. Addresses in MAIL FROM and RCPT TO are written inside angle brackets on the wire.

## 3. Raw transcript

```text
S: 220 mx.example.org ESMTP Postfix
C: EHLO mail.sender.com
S: 250-mx.example.org
S: 250-SIZE 52428800
S: 250-STARTTLS
S: 250 8BITMIME
C: MAIL FROM:<alice@sender.com>
S: 250 2.1.0 Ok
C: RCPT TO:<bob@example.org>
S: 250 2.1.5 Ok
C: DATA
S: 354 End data with <CR><LF>.<CR><LF>
C: From: Alice <alice@sender.com>
C: To: Bob <bob@example.org>
C: Subject: Hello
C:
C: Hi Bob!
C: .
S: 250 2.0.0 Ok: queued as 4F2A1
C: QUIT
S: 221 2.0.0 Bye

  Envelope = MAIL FROM / RCPT TO  (used for routing)
  Message  = headers + blank line + body (inside DATA)
```
