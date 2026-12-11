# TCP Three-Way Handshake — Diagrams

## 1. Handshake, data and 4-way termination

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    Note over S: LISTEN
    C->>S: SYN seq=1000
    Note over C: SYN_SENT
    S->>C: SYN+ACK seq=5000 ack=1001
    Note over S: SYN_RCVD
    C->>S: ACK seq=1001 ack=5001
    Note over C,S: ESTABLISHED
    C->>S: Data 100 bytes seq=1001
    S->>C: ACK ack=1101
    C->>S: FIN seq=1101
    Note over C: FIN_WAIT_1
    S->>C: ACK ack=1102
    Note over S: CLOSE_WAIT
    Note over C: FIN_WAIT_2
    S->>C: FIN seq=5001
    Note over S: LAST_ACK
    C->>S: ACK ack=5002
    Note over C: TIME_WAIT for 2 x MSL
    Note over S: CLOSED
```

The client is the active opener and active closer, so it ends in TIME_WAIT. SYN and FIN each consume one sequence number.

## 2. TCP state machine (simplified)

```mermaid
stateDiagram-v2
    [*] --> CLOSED
    CLOSED --> LISTEN : passive open
    CLOSED --> SYN_SENT : active open, send SYN
    LISTEN --> SYN_RCVD : recv SYN, send SYN-ACK
    SYN_SENT --> ESTABLISHED : recv SYN-ACK, send ACK
    SYN_SENT --> SYN_RCVD : recv SYN, simultaneous open
    SYN_RCVD --> ESTABLISHED : recv ACK
    ESTABLISHED --> FIN_WAIT_1 : close, send FIN
    ESTABLISHED --> CLOSE_WAIT : recv FIN, send ACK
    FIN_WAIT_1 --> FIN_WAIT_2 : recv ACK
    FIN_WAIT_1 --> CLOSING : recv FIN, send ACK
    FIN_WAIT_2 --> TIME_WAIT : recv FIN, send ACK
    CLOSING --> TIME_WAIT : recv ACK
    CLOSE_WAIT --> LAST_ACK : close, send FIN
    LAST_ACK --> CLOSED : recv ACK
    TIME_WAIT --> CLOSED : 2 x MSL timeout
```

Left path is the active closer, right path (CLOSE_WAIT, LAST_ACK) is the passive closer.

## 3. SYN flood vs SYN cookies

```mermaid
flowchart LR
    A["Attacker: spoofed SYNs"] --> B["Server SYN backlog"]
    B --> C{"Backlog full?"}
    C -- "No" --> D["Store half-open entry, send SYN-ACK"]
    C -- "Yes, cookies off" --> E["Drop new SYNs: legit clients refused"]
    C -- "Yes, cookies on" --> F["Encode state in ISN, store nothing"]
    F --> G["Valid ACK with cookie+1 rebuilds connection"]
```

SYN cookies move the half-open state into the sequence number, so a flood cannot exhaust memory.

## TCP header (fields relevant to the handshake)

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+-------------------------------+-------------------------------+
|          Source Port          |       Destination Port        |
+-------------------------------+-------------------------------+
|                        Sequence Number (ISN in SYN)           |
+---------------------------------------------------------------+
|                     Acknowledgment Number                     |
+-------+-------+-+-+-+-+-+-+-+-+-------------------------------+
| Offset| Rsvd  |C|E|U|A|P|R|S|F|            Window             |
|       |       |W|C|R|C|S|S|Y|I|                               |
|       |       |R|E|G|K|H|T|N|N|                               |
+-------+-------+-+-+-+-+-+-+-+-+-------------------------------+
|           Checksum            |        Urgent Pointer         |
+-------------------------------+-------------------------------+
|  Options: MSS, Window Scale, SACK-Permitted, Timestamps, TFO  |
+---------------------------------------------------------------+
```
