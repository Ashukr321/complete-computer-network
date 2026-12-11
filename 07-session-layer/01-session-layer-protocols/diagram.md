# Session Layer Protocols — Diagrams

## 1. Session lifecycle

```mermaid
stateDiagram-v2
    [*] --> Idle
    Idle --> Establishing: Connect request
    Establishing --> Active: Parameters agreed and authenticated
    Establishing --> Idle: Rejected
    Active --> Active: Data exchange and sync points
    Active --> Recovering: Transport connection lost
    Recovering --> Active: Resume from last checkpoint
    Recovering --> Terminated: Recovery failed
    Active --> Terminated: Orderly release or abort
    Terminated --> [*]
```

A session can survive a broken transport connection by resuming from its last checkpoint.

## 2. Checkpoints during a large transfer

```mermaid
sequenceDiagram
    participant A as Sender
    participant B as Receiver
    A->>B: Session establish request
    B->>A: Session accepted (session ID 42)
    A->>B: Data pages 1 to 100
    A->>B: Sync point 1
    B->>A: Sync point 1 confirmed
    A->>B: Data pages 101 to 150
    Note over A,B: Connection fails
    A->>B: Re-establish session 42
    B->>A: Resume from sync point 1
    A->>B: Data pages 101 to 200
    A->>B: Release request
    B->>A: Release confirmed
```

Only data after the last confirmed checkpoint is resent.

## 3. SIP call session setup and teardown

```mermaid
sequenceDiagram
    participant Alice
    participant Proxy as SIPProxy
    participant Bob
    Alice->>Proxy: INVITE
    Proxy->>Alice: 100 Trying
    Proxy->>Bob: INVITE
    Bob->>Proxy: 180 Ringing
    Proxy->>Alice: 180 Ringing
    Bob->>Proxy: 200 OK
    Proxy->>Alice: 200 OK
    Alice->>Bob: ACK
    Note over Alice,Bob: Media flows over RTP
    Bob->>Alice: BYE
    Alice->>Bob: 200 OK
```

SIP manages the session; RTP carries the actual voice or video.

## 4. Where session protocols sit

```text
OSI layer          Examples                               TCP/IP reality
+---------------+  -----------------------------------    -------------------------
| 7 Application |  HTTP, FTP, SMTP                       |
| 6 Presentation|  TLS (debated), MIME, ASN.1            |  Application layer
| 5 Session     |  NetBIOS, RPC, SOCKS, SIP, PPTP,       |  (cookies, TLS tickets,
|               |  SMB session setup, ADSP, ZIP, ASP     |   app-level sessions)
+---------------+  -----------------------------------    -------------------------
| 4 Transport   |  TCP, UDP                              |  Transport
+---------------+                                         -------------------------
```
