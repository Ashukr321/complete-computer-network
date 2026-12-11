# Error Control — Diagrams

## 1. Classification of error control techniques

```mermaid
flowchart TD
    EC["Error control"] --> DET["Error detection"]
    EC --> COR["Error correction"]
    DET --> PAR["Parity - 1D and 2D"]
    DET --> CS["Checksum - ones complement"]
    DET --> CRC["CRC - modulo-2 division"]
    COR --> FEC["Forward error correction"]
    COR --> ARQ["Retransmission - ARQ"]
    FEC --> HAM["Hamming code"]
    FEC --> RS["Reed-Solomon, LDPC, Turbo"]
    ARQ --> SW["Stop-and-Wait"]
    ARQ --> GBN["Go-Back-N"]
    ARQ --> SR["Selective Repeat"]
```

Detection only tells you something is wrong; correction either fixes it locally (FEC) or asks for a resend (ARQ).

## 2. CRC sender and receiver

```text
SENDER                                        RECEIVER
Data D (k bits)                               Received codeword (k + r bits)
   |                                             |
Append r zeros (r = degree of generator)      Divide by same generator G (mod-2)
   |                                             |
Divide by generator G (mod-2 / XOR)           Remainder == 0 ?
   |                                            /          \
Remainder R (r bits)                         Yes            No
   |                                       Accept        Discard / NAK
Transmit  D + R  ------------------------>

Example: D = 100100, G = 1101 -> R = 001 -> transmit 100100001
```

The sender's remainder makes the codeword exactly divisible by the generator, so a non-zero remainder at the receiver means corruption.

## 3. ARQ behaviour on a lost frame

```mermaid
sequenceDiagram
    participant S as Sender
    participant R as Receiver
    Note over S,R: Go-Back-N, window 4
    S->>R: Frame 0
    S--xR: Frame 1 lost
    S->>R: Frame 2, discarded out of order
    S->>R: Frame 3, discarded out of order
    R-->>S: ACK 1 meaning next expected is 1
    Note over S: Timer for frame 1 expires
    S->>R: Resend frames 1, 2 and 3
    Note over S,R: Selective Repeat would buffer 2 and 3 and resend only frame 1
```

Go-Back-N is simple but resends good frames; Selective Repeat resends only what was lost.

## 4. Hamming(7,4) layout

```text
Position:   1    2    3    4    5    6    7
Role:      P1   P2   D    P4   D    D    D
Value:      0    1    1    0    0    1    1     data 1011 -> codeword 0110011

P1 covers 1,3,5,7   P2 covers 2,3,6,7   P4 covers 4,5,6,7
Error in bit 6 -> syndrome P4 P2 P1 = 1 1 0 = 6 -> flip bit 6
```

Parity bits at powers of two make the syndrome equal to the error position.
