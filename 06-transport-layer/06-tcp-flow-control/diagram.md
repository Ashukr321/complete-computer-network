# TCP Flow Control — Diagrams

## 1. Sliding window with window updates and zero window

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver (RcvBuffer 4000)
    S->>R: Bytes 1-1000
    S->>R: Bytes 1001-2000
    S->>R: Bytes 2001-3000
    Note over R: App reads bytes 1-500
    R-->>S: ACK 2001, Win 2500
    Note over S: in flight 1000, may send 1500 more
    S->>R: Bytes 3001-4500
    R-->>S: ACK 4501, Win 0
    Note over S: Stop sending, start persist timer
    Note over S: Persist timer expires
    S->>R: Zero window probe (1 byte)
    R-->>S: ACK 4501, Win 0
    Note over R: App reads 2000 bytes
    R-->>S: ACK 4501, Win 2000 (window update)
    S->>R: Bytes 4501-5500
```

The receiver alone decides how much the sender may have outstanding. Probes keep a lost window update from deadlocking the connection.

## 2. Nagle plus delayed ACK stall (write-write-read)

```mermaid
sequenceDiagram
    participant C as Client (Nagle on)
    participant S as Server (delayed ACK)
    C->>S: send header 200 B (nothing in flight, sent now)
    Note over C: send body 300 B, held by Nagle
    Note over S: Has no reply yet, waits up to 40-200 ms
    S-->>C: Delayed ACK
    C->>S: Body 300 B released
    S-->>C: Response
```

Each side waits for the other. Fix with `TCP_NODELAY`, or send header and body in one write.

## 3. Sender decision: how much can I send?

```mermaid
flowchart TD
    A["App writes data"] --> B["Compute in flight = LastByteSent - LastByteAcked"]
    B --> C["Usable = min(rwnd, cwnd) - in flight"]
    C --> D{"Usable greater than 0?"}
    D -- "No, rwnd is 0" --> E["Start persist timer, send probes"]
    D -- "No, cwnd full" --> F["Wait for ACKs"]
    D -- "Yes" --> G{"Full MSS available or nothing in flight?"}
    G -- "Yes" --> H["Send segment"]
    G -- "No and Nagle on" --> I["Buffer until ACK or full MSS"]
    G -- "No and TCP_NODELAY" --> H
```

Flow control (`rwnd`), congestion control (`cwnd`) and Nagle all gate the same send path.

## Sender and receiver buffers (byte view)

```text
SENDER send buffer (LastByteAcked=2000, LastByteSent=3000, LastByteWritten=6000)

  1       2000 2001    3000 3001          4500 4501         6000
  |  ACKed   |  in flight  |  usable window  | not yet allowed |
             |<------ min(rwnd, cwnd) = 2500 ------>|
                                  (right edge = 2001 + 2500 - 1 = 4500)

RECEIVER receive buffer (RcvBuffer=4000, LastByteRead=500, LastByteRcvd=2000)

  501                2000 2001                         4500
  | buffered, unread  |           free = rwnd 2500        |
  |<---- 1500 ------->|<------------- 2500 -------------->|
```

## Window scaling

```text
SYN      : Window=65535, WScale=8   (scale applies to later segments)
Later ACK: Window field = 2000  ->  real window = 2000 x 2^8 = 512,000 B
Max      : 65535 x 2^14 = 1,073,725,440 B (about 1 GiB)
```
