# Definition of Computer Network — Diagrams

## 1. Components of a simple network

```mermaid
flowchart LR
    PC1["PC 1 (NIC)"] --> SW["Switch (Layer 2)"]
    PC2["PC 2 (NIC)"] --> SW
    PR["Printer"] --> SW
    AP["Wi-Fi Access Point"] --> SW
    PH["Phone"] -.-> AP
    SW --> R["Router (Layer 3)"]
    R --> M["Modem"]
    M --> ISP["ISP / Internet"]
```

End devices connect through NICs to a switch; the router links the LAN to other networks via the modem and ISP.

## 2. Five components of data communication

```mermaid
flowchart LR
    S["Sender"] -->|"Message"| MED["Transmission medium"]
    MED -->|"Message"| R["Receiver"]
    P1["Protocol (rules)"] -.-> S
    P2["Protocol (rules)"] -.-> R
```

Both sides must follow the same protocol for the message to be understood.

## 3. Transmission modes

```mermaid
flowchart LR
    subgraph Simplex
        A1["Keyboard"] --> B1["CPU"]
    end
    subgraph HalfDuplex["Half duplex"]
        A2["Walkie-talkie A"] <-.->|"one at a time"| B2["Walkie-talkie B"]
    end
    subgraph FullDuplex["Full duplex"]
        A3["Phone A"] <-->|"simultaneous"| B3["Phone B"]
    end
```

Simplex is one way, half duplex alternates, full duplex sends both ways at once.

```text
Simplex:      A ---------------> B

Half duplex:  A ---------------> B   (time t1)
              A <--------------- B   (time t2)

Full duplex:  A ---------------> B
              A <--------------- B   (same time)
```
