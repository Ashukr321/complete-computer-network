# Medium Access Control (MAC) Protocols — Diagrams

## 1. Classification of multiple-access protocols

```mermaid
flowchart TD
    MA["Multiple access protocols"] --> RA["Random access"]
    MA --> CA["Controlled access"]
    MA --> CH["Channelization"]
    RA --> PA["Pure ALOHA (18.4%)"]
    RA --> SA["Slotted ALOHA (36.8%)"]
    RA --> CS["CSMA (1, non, p-persistent)"]
    CS --> CD["CSMA/CD - wired Ethernet"]
    CS --> CAV["CSMA/CA - Wi-Fi"]
    CA --> RES["Reservation"]
    CA --> POL["Polling"]
    CA --> TOK["Token passing"]
    CH --> FD["FDMA"]
    CH --> TD["TDMA"]
    CH --> CDM["CDMA"]
```

Random access tolerates collisions, controlled access prevents them by taking turns, channelization divides the channel.

## 2. Vulnerable time: pure vs slotted ALOHA

```text
Pure ALOHA (frame F sent at time t, length Tfr):
   collides with any frame starting in (t - Tfr, t + Tfr)
   |<------ Tfr ------>|<------ Tfr ------>|
 t-Tfr                 t                 t+Tfr
   [other frame overlaps tail]  [F]  [other frame overlaps head]
   vulnerable time = 2 Tfr      S = G e^(-2G), max 0.184

Slotted ALOHA:
 | slot | slot | slot | slot |
 |  F   |      |      |      |   only frames in the SAME slot collide
   vulnerable time = Tfr        S = G e^(-G),  max 0.368
```

Slotting halves the vulnerable period, doubling the maximum throughput.

## 3. CSMA/CD flowchart with binary exponential backoff

```mermaid
flowchart TD
    S["Frame ready, n = 0"] --> SENSE["Sense medium"]
    SENSE -->|"busy"| SENSE
    SENSE -->|"idle"| TX["Transmit and monitor"]
    TX --> COL{"Collision detected?"}
    COL -->|"no, frame done"| OK["Success"]
    COL -->|"yes"| JAM["Send jam signal, n = n + 1"]
    JAM --> MAX{"n greater than 15?"}
    MAX -->|"yes"| ABORT["Abort, report error"]
    MAX -->|"no"| BO["Pick K in 0 to 2^min(n,10) - 1, wait K x 512 bit times"]
    BO --> SENSE
```

The minimum frame must last at least one round trip (Tt at least 2Tp) so the sender is still transmitting when it detects the collision.

## 4. CSMA/CA with RTS/CTS solving the hidden terminal

```mermaid
sequenceDiagram
    participant A as Station A
    participant B as Access point B
    participant C as Station C (hidden from A)
    Note over A: Channel idle for DIFS, backoff reaches 0
    A->>B: RTS (duration)
    Note over B: wait SIFS
    B->>A: CTS (duration)
    B-->>C: CTS overheard, C sets NAV and defers
    Note over A: wait SIFS
    A->>B: DATA
    Note over B: wait SIFS
    B->>A: ACK
    Note over C: NAV expires, C contends after DIFS
```

C cannot hear A's RTS but hears B's CTS, so it stays silent for the whole exchange.

## 5. Token passing in a logical ring

```mermaid
flowchart LR
    S1["Station 1"] -->|"token"| S2["Station 2"]
    S2 -->|"token"| S3["Station 3"]
    S3 -->|"token"| S4["Station 4"]
    S4 -->|"token"| S1
```

Only the token holder may transmit, for at most the token holding time, then it passes the token on.
