# Jitter — Diagrams

## 1. Steady sending, irregular arrival

```mermaid
sequenceDiagram
    participant S as Sender (every 20 ms)
    participant N as Network queues
    participant R as Receiver
    S->>N: Packet 1 at t=0
    N->>R: Arrives t=50 (delay 50)
    S->>N: Packet 2 at t=20
    N->>R: Arrives t=75 (delay 55)
    S->>N: Packet 3 at t=40
    N->>R: Arrives t=88 (delay 48)
    S->>N: Packet 4 at t=60
    N->>R: Arrives t=120 (delay 60)
    Note over R: Delays vary between 48 and 60 ms - that variation is jitter
```

Packets leave evenly spaced but arrive unevenly because queuing delay changes.

## 2. Jitter buffer at the receiver

```mermaid
flowchart LR
    A["Packets arrive irregularly and out of order"] --> B["Jitter buffer - reorder and hold"]
    B --> C{"Packet arrived before playout time?"}
    C -- "Yes" --> D["Play out at steady 20 ms intervals"]
    C -- "No, too late" --> E["Discard and apply loss concealment"]
    B -.-> F["Adaptive logic resizes buffer from measured jitter"]
```

The buffer trades extra fixed delay for smooth playback; late packets are treated as lost.

## 3. QoS to reduce jitter

```mermaid
flowchart LR
    V["Voice packets DSCP EF 46"] --> Q1["Priority queue (LLQ)"]
    VI["Video DSCP AF41"] --> Q2["Bandwidth-guaranteed queue"]
    BU["Bulk download best effort"] --> Q3["Default queue with fq_codel"]
    Q1 --> SCH["Scheduler on egress link"]
    Q2 --> SCH
    Q3 --> SCH
    SCH --> L["WAN link"]
```

Voice is always sent first, so it does not wait behind large bulk packets.

```text
Send times:    |----|----|----|----|----|      (every 20 ms)
               1    2    3    4    5

Arrival times: |------|--|-------|---|-----|   (irregular = jitter)
               1      2  3       4   5

After jitter buffer (+60 ms fixed):
Playout:              |----|----|----|----|----|   (steady again)
                      1    2    3    4    5
```
