# Application Layer Protocols — Diagrams

## 1. Protocols grouped by transport

```mermaid
flowchart TB
    APP["Application layer"] --> TCP["TCP"]
    APP --> UDP["UDP"]
    TCP --> H["HTTP 80 / HTTPS 443"]
    TCP --> F["FTP 20, 21"]
    TCP --> S["SMTP 25, 587"]
    TCP --> P["POP3 110 / IMAP 143"]
    TCP --> SS["SSH 22 / Telnet 23"]
    UDP --> D["DNS 53"]
    UDP --> DH["DHCP 67, 68"]
    UDP --> T["TFTP 69"]
    UDP --> N["NTP 123"]
    UDP --> SN["SNMP 161, 162"]
```

Reliability-sensitive protocols use TCP; short queries and broadcasts use UDP (DNS also uses TCP for large replies).

## 2. Email delivery flow

```mermaid
sequenceDiagram
    participant UA1 as Sender mail client
    participant MS1 as Sender mail server
    participant DNS as DNS
    participant MS2 as Recipient mail server
    participant UA2 as Recipient mail client
    UA1->>MS1: SMTP submission (port 587, STARTTLS)
    MS1->>DNS: MX lookup for recipient domain
    DNS-->>MS1: MX record
    MS1->>MS2: SMTP relay (port 25)
    UA2->>MS2: IMAP (993) or POP3 (995) fetch
    MS2-->>UA2: Messages
```

SMTP pushes mail between servers; IMAP or POP3 pulls it to the reader.

## 3. DHCP DORA

```mermaid
sequenceDiagram
    participant C as Client (port 68)
    participant S as DHCP server (port 67)
    C->>S: DHCPDISCOVER (broadcast)
    S-->>C: DHCPOFFER (IP, mask, gateway, DNS, lease)
    C->>S: DHCPREQUEST (broadcast, accepts offer)
    S-->>C: DHCPACK
```

Four messages give the client its IP configuration.
