# Checksum — Diagrams

## 1. Sender and receiver checksum process

```mermaid
flowchart LR
    subgraph SND["Sender"]
        A["Data split into 16-bit words"] --> B["Set checksum field to 0"]
        B --> C["Ones complement sum with end-around carry"]
        C --> D["Invert all bits to get checksum"]
        D --> E["Transmit data plus checksum"]
    end
    subgraph RCV["Receiver"]
        F["Sum all words including checksum"] --> G{"Result equals 0xFFFF?"}
        G -->|"Yes"| H["Accept data"]
        G -->|"No"| I["Discard - error detected"]
    end
    E --> F
```

The receiver does not need to separate out the checksum; it just adds everything and expects all ones.

## 2. Error detection in TCP with retransmission

```mermaid
sequenceDiagram
    participant S as Sender
    participant N as Network
    participant R as Receiver
    S->>N: Segment with checksum 0xB53D
    N->>R: Segment arrives with one bit flipped
    R->>R: Verify sum is not 0xFFFF
    Note over R: Segment silently discarded, no ACK
    Note over S: Retransmission timer expires or duplicate ACKs arrive
    S->>R: Retransmitted segment
    R->>R: Verify sum equals 0xFFFF
    R->>S: ACK
```

The checksum only detects the error; TCP's retransmission mechanism recovers from it.

## 3. Worked example (binary)

```text
  W1        0110 0110 0110 0000    (0x6660)
+ W2        0101 0101 0101 0101    (0x5555)
  -------------------------------
            1011 1011 1011 0101    (0xBBB5)
+ W3        1000 1111 0000 1100    (0x8F0C)
  -------------------------------
          1 0100 1010 1100 0001    carry out of bit 15
  wrap  +                      1
  -------------------------------
  Sum       0100 1010 1100 0010    (0x4AC2)
  Checksum  1011 0101 0011 1101    (0xB53D) = NOT sum

Receiver: 0x4AC2 + 0xB53D = 1111 1111 1111 1111  -> OK
```

## 4. TCP/UDP pseudo-header used in the checksum

```text
 0      7 8     15 16    23 24    31
+--------+--------+--------+--------+
|          Source IPv4 address      |
+--------+--------+--------+--------+
|       Destination IPv4 address    |
+--------+--------+--------+--------+
|  zero  |protocol|  TCP/UDP length |
+--------+--------+--------+--------+
followed by the real TCP/UDP header (checksum field = 0) and the data

IPv4 header checksum position:
| Ver | IHL | DSCP/ECN | Total length | ID | Flags/Frag | TTL | Proto | Header checksum | Src | Dst |
                                                                     ^^^^^^^^^^^^^^^ bytes 10-11
```
