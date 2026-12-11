# Packet Switching — Diagrams

## 1. Datagram switching: packets take different paths

```mermaid
flowchart LR
    S["Sender: message split into P1 P2 P3"] --> R1["Router R1"]
    R1 -->|"P1, P3"| R2["Router R2"]
    R1 -->|"P2"| R3["Router R3"]
    R2 --> R4["Router R4"]
    R3 --> R4
    R4 --> D["Receiver: gets P1 P3 P2, TCP reorders"]
```

Each router routes every packet independently, so order is not guaranteed.

## 2. Virtual circuit lifecycle

```mermaid
sequenceDiagram
    participant A as HostA
    participant S1 as Switch1
    participant S2 as Switch2
    participant B as HostB
    A->>S1: Setup request
    S1->>S2: Setup (S1 assigns VCI 14 on outgoing link)
    S2->>B: Setup (S2 assigns VCI 22)
    B-->>A: Connect / accept
    A->>S1: Data with VCI 14
    S1->>S2: Label swapped, data with VCI 22
    S2->>B: Data delivered in order
    A->>B: Release (teardown)
    Note over S1,S2: Table entries removed
```

All data follows the path fixed during setup; switches only look up and swap the short VCI.

## 3. Choosing a switching technique

```mermaid
flowchart TD
    Q["Need to send data"] --> C{"Dedicated path reserved?"}
    C -->|"Yes"| CS["Circuit switching (PSTN)"]
    C -->|"No"| U{"Unit of transfer?"}
    U -->|"Whole message"| MS["Message switching (telegraph)"]
    U -->|"Packets"| P{"Connection setup?"}
    P -->|"Yes"| VC["Virtual circuit (ATM, Frame Relay, X.25)"]
    P -->|"No"| DG["Datagram (IP)"]
```

## ATM cell format and store-and-forward timing

```text
ATM cell (53 bytes) - UNI header
+------+------+------+-----+-----+-----+------------------------------+
| GFC  | VPI  | VCI  | PT  | CLP | HEC |          Payload             |
| 4 b  | 8 b  | 16 b | 3 b | 1 b | 8 b |          48 bytes            |
+------+------+------+-----+-----+-----+------------------------------+
|<----------- 5-byte header ---------->|<------ 48-byte payload ----->|

Store-and-forward, 3 packets over 3 links (each slot = L/R):
time slot:   1     2     3     4     5
link 1:     P1    P2    P3
link 2:           P1    P2    P3
link 3:                 P1    P2    P3
Total = (N + P - 1) x L/R = (3 + 3 - 1) = 5 slots
```
