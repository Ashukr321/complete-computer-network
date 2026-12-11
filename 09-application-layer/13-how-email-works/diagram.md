# How Email Works — Diagrams

## 1. End-to-end email flow

```mermaid
flowchart LR
    A["Alice MUA (Outlook)"] -->|"SMTP 587 STARTTLS + AUTH"| MSA["MSA / sending MTA (smtp.gmail.com)"]
    MSA -->|"DNS query: MX for example.com"| DNS["DNS"]
    DNS -->|"10 mx1.example.com"| MSA
    MSA -->|"SMTP 25 with STARTTLS"| MX["Receiving MTA (mx1.example.com)"]
    MX -->|"SPF, DKIM, DMARC, spam checks"| MDA["MDA"]
    MDA --> MB["Bob mailbox"]
    MB -->|"IMAP 993 or POP3 995"| B["Bob MUA"]
    MB -->|"HTTPS webmail"| W["Bob browser"]
```

Push with SMTP up to the recipient's server, pull with IMAP/POP3 from the mailbox.

## 2. SMTP transaction between servers

```mermaid
sequenceDiagram
    participant S as SendingMTA
    participant R as ReceivingMTA
    S->>R: TCP connect port 25
    R->>S: 220 service ready
    S->>R: EHLO mail.gmail.com
    R->>S: 250 extensions incl STARTTLS
    S->>R: STARTTLS then TLS handshake
    S->>R: MAIL FROM alice@gmail.com
    R->>S: 250 OK
    S->>R: RCPT TO bob@example.com
    R->>S: 250 OK (or 550 user unknown)
    S->>R: DATA
    R->>S: 354 start input
    S->>R: Headers, body, final dot line
    R->>S: 250 queued
    S->>R: QUIT
    R->>S: 221 bye
```

## 3. Authentication checks at the receiver

```mermaid
flowchart TD
    M["Incoming message"] --> SPF{"SPF: is sending IP allowed for envelope domain?"}
    M --> DK{"DKIM: signature valid for d= domain?"}
    SPF --> AL{"DMARC: does a passing SPF or DKIM domain align with From domain?"}
    DK --> AL
    AL -->|"Yes"| IN["Deliver to inbox (subject to spam score)"]
    AL -->|"No"| P{"DMARC policy p="}
    P -->|"none"| IN
    P -->|"quarantine"| SP["Spam folder"]
    P -->|"reject"| RJ["Reject with 5xx"]
```

## Message structure

```text
Envelope (SMTP):  MAIL FROM:<alice@gmail.com>   RCPT TO:<bob@example.com>
-----------------------------------------------------------------------
Received: from mail.gmail.com ... by mx1.example.com ...   <- added per hop
DKIM-Signature: v=1; a=rsa-sha256; d=gmail.com; s=20230601; ...
From: Alice <alice@gmail.com>
To: Bob <bob@example.com>
Subject: Report
Date: Fri, 11 Dec 2026 10:00:00 +0530
Message-ID: <abc123@mail.gmail.com>
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="XYZ"
                                                <- blank line ends headers
--XYZ
Content-Type: text/plain; charset=UTF-8

Hi Bob, report attached.
--XYZ
Content-Type: application/pdf; name="report.pdf"
Content-Transfer-Encoding: base64

JVBERi0xLjQK...
--XYZ--
```
