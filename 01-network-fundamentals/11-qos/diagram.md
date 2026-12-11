# QoS (Quality of Service) — Diagrams

## 1. QoS processing pipeline on a router

```mermaid
flowchart LR
    PKT["Incoming packet"] --> CL["Classify (ACL, ports, NBAR)"]
    CL --> MK["Mark (DSCP, CoS)"]
    MK --> PO["Police (drop or re-mark excess)"]
    PO --> CA["Congestion avoidance (WRED)"]
    CA --> Q1["Priority queue - voice EF"]
    CA --> Q2["CBWFQ queue - video AF41"]
    CA --> Q3["CBWFQ queue - data AF21"]
    CA --> Q4["Default queue - best effort"]
    Q1 --> SCH["Scheduler (LLQ)"]
    Q2 --> SCH
    Q3 --> SCH
    Q4 --> SCH
    SCH --> SH["Shaper (smooth to CIR)"]
    SH --> OUT["Egress interface"]
```

Classification and marking happen once at the edge; queuing, dropping and shaping happen at every congested egress.

## 2. Token bucket algorithm

```mermaid
flowchart TD
    T["Tokens added at rate r"] --> B["Bucket holds up to b tokens"]
    B -->|"bucket full"| X["Extra tokens discarded"]
    P["Packet of size L arrives"] --> C{"At least L tokens in bucket?"}
    C -->|"Yes"| S["Send packet and remove L tokens"]
    C -->|"No, policer"| D["Drop or re-mark packet"]
    C -->|"No, shaper"| W["Queue packet until tokens are available"]
```

Bursts up to b are allowed; long-term rate cannot exceed r.

## 3. IntServ RSVP reservation

```mermaid
sequenceDiagram
    participant S as Sender
    participant R1 as Router1
    participant R2 as Router2
    participant Rx as Receiver
    S->>R1: PATH (traffic spec)
    R1->>R2: PATH (path state stored)
    R2->>Rx: PATH
    Rx->>R2: RESV (reserve bandwidth)
    R2->>R1: RESV (admission control OK)
    R1->>S: RESV
    Note over S,Rx: Per-flow state kept in every router and refreshed periodically
```

Per-flow state in every hop is why IntServ does not scale to the Internet.

## 4. DS field in the IPv4 header and policing vs shaping

```text
IPv4 header byte 2 (formerly ToS):
 bit:  0   1   2   3   4   5   6   7
     +---+---+---+---+---+---+---+---+
     |        DSCP (6 bits)  |  ECN  |
     +---+---+---+---+---+---+---+---+
     | IP Prec   |                       (old 3-bit IP Precedence)
     EF = 101110 (46)   AF41 = 100010 (34)   CS6 = 110000 (48)

Rate                Policing                        Shaping
 ^      /\    /\                             ^
 |     /  \  /  \     excess dropped         |   ________________  excess delayed
 |----/----\/----\---- CIR -------           |--/----------------\--- CIR ---
 |   /            \                          | /                  \
 +------------------------> time             +------------------------> time
```
