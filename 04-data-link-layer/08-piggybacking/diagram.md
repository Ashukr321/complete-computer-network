# Piggybacking — Diagrams

## 1. Without vs with piggybacking

```mermaid
sequenceDiagram
    participant A as Station A
    participant B as Station B
    Note over A,B: Without piggybacking - 4 frames
    A->>B: Data seq=0
    B->>A: ACK 1
    B->>A: Data seq=0
    A->>B: ACK 1
    Note over A,B: With piggybacking - 3 frames
    A->>B: Data seq=0, ack=0
    B->>A: Data seq=0, ack=1
    A->>B: Data seq=1, ack=1
```

Each data frame also acknowledges the last frame received from the other side, removing standalone ACK frames.

## 2. ACK timer decision at the receiver

```mermaid
flowchart TD
    A["Frame received correctly"] --> B["Start ACK timer"]
    B --> C{"Outgoing data ready before timer expires?"}
    C -- "Yes" --> D["Send data frame with ack field set"]
    C -- "No, timer expired" --> E["Send standalone ACK frame"]
    D --> F["Sender slides window"]
    E --> F
```

The ACK timer must be shorter than the sender's retransmission timer to avoid needless retransmissions.

## Frame layout

```text
Piggybacked data frame (generic sliding window)
+--------+-------+-------+----------------+-----+
| kind   |  seq  |  ack  |     data       | CRC |
+--------+-------+-------+----------------+-----+

HDLC I-frame control field (modulo 8)
 bit:  1     2  3  4    5     6  7  8
     +---+---------+-----+---------+
     | 0 |  N(S)   | P/F |  N(R)   |
     +---+---------+-----+---------+
       N(S) = this frame's sequence
       N(R) = piggybacked ACK, next frame expected
```
