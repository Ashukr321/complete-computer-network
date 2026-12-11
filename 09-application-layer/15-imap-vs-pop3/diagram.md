# IMAP vs POP3 — Diagrams

## 1. Where SMTP, POP3 and IMAP fit

```mermaid
flowchart LR
    A["Sender mail client"] -->|"SMTP submission 587"| B["Sender mail server MTA"]
    B -->|"DNS MX lookup"| DNS["DNS"]
    B -->|"SMTP relay 25"| C["Recipient mail server"]
    C --> MB["Recipient mailbox store"]
    MB -->|"POP3 110 or 995"| D["Desktop client - downloads mail"]
    MB -->|"IMAP 143 or 993"| E["Phone client - synced view"]
    MB -->|"IMAP 143 or 993"| F["Laptop client - synced view"]
```

SMTP pushes mail to the recipient's server; POP3 or IMAP pulls it from there to the reader.

## 2. POP3 session states

```mermaid
stateDiagram-v2
    [*] --> Authorization: TCP connect, +OK greeting
    Authorization --> Transaction: USER and PASS accepted
    Transaction --> Transaction: STAT, LIST, RETR, DELE, RSET
    Transaction --> Update: QUIT
    Update --> [*]: Marked messages deleted, connection closed
```

Deletions are only committed in the Update state, so a dropped connection deletes nothing.

## 3. IMAP sync across devices

```mermaid
sequenceDiagram
    participant P as Phone
    participant S as IMAP server
    participant L as Laptop
    L->>S: a1 SELECT INBOX then a2 IDLE
    P->>S: a1 FETCH 5 BODY and STORE 5 +FLAGS Seen
    S-->>P: OK, message 5 now Seen
    S-->>L: Untagged FETCH 5 FLAGS Seen pushed via IDLE
    Note over L: Laptop shows message 5 as read
    P->>S: a2 MOVE 5 Archive
    S-->>L: Untagged EXPUNGE 5
```

The server holds the single source of truth, so every IMAP client sees the same flags and folders.
