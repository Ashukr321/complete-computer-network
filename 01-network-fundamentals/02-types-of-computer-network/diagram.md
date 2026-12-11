# Types of Computer Network — Diagrams

## 1. Network scale hierarchy

```mermaid
flowchart TB
    PAN["PAN (1-10 m) - phone + earbuds"] --> LAN["LAN (building) - office Ethernet/Wi-Fi"]
    LAN --> CAN["CAN (campus) - several LANs"]
    CAN --> MAN["MAN (city) - ISP fiber ring"]
    MAN --> WAN["WAN (country/global) - Internet"]
```

Each larger network type is usually built by interconnecting smaller ones.

## 2. LANs joined by a WAN

```mermaid
flowchart LR
    subgraph LAN1["LAN - Delhi office"]
        A1["PC"] --> S1["Switch"]
        A2["PC"] --> S1
        S1 --> R1["Router"]
    end
    subgraph LAN2["LAN - Mumbai office"]
        B1["PC"] --> S2["Switch"]
        B2["Server"] --> S2
        S2 --> R2["Router"]
    end
    R1 <-->|"WAN link (MPLS / Internet VPN)"| R2
```

Routers at the edge of each LAN connect the sites over a WAN.

## 3. Client-server vs peer-to-peer

```mermaid
flowchart TB
    subgraph CS["Client-server"]
        SRV["Server"]
        C1["Client 1"] --> SRV
        C2["Client 2"] --> SRV
        C3["Client 3"] --> SRV
    end
    subgraph P2P["Peer-to-peer"]
        P1["Peer 1"] <--> P2["Peer 2"]
        P2 <--> P3["Peer 3"]
        P3 <--> P1
    end
```

Client-server centralises services on a server; in P2P every peer serves and consumes.
