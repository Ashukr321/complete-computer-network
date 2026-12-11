# Firewall — Diagrams

## 1. Rule evaluation (first match wins)

```mermaid
flowchart TD
    P["Packet arrives"] --> S{"Matches existing connection in state table?"}
    S -->|"Yes"| A["Allow (stateful fast path)"]
    S -->|"No"| R1{"Rule 1 matches?"}
    R1 -->|"Yes"| ACT1["Apply rule 1 action"]
    R1 -->|"No"| R2{"Rule 2 matches?"}
    R2 -->|"Yes"| ACT2["Apply rule 2 action"]
    R2 -->|"No"| RN{"More rules?"}
    RN -->|"No"| D["Default policy: deny and log"]
    ACT1 --> L["If allowed: add entry to state table"]
    ACT2 --> L
```

## 2. DMZ architecture

```mermaid
flowchart LR
    I["Internet"] --> FW["Firewall (three-legged)"]
    FW -->|"Allow TCP 443, 25"| DMZ["DMZ: web, mail, public DNS"]
    FW -->|"Deny from Internet"| LAN["Internal LAN: users, DB, file servers"]
    DMZ -->|"Only app to DB port 5432"| LAN
    LAN -->|"Outbound per policy"| FW
```

Public servers sit in the DMZ; a compromised DMZ host still cannot freely reach the internal LAN.

## 3. Stateful inspection of an outbound connection

```mermaid
sequenceDiagram
    participant C as InternalClient
    participant F as StatefulFirewall
    participant W as WebServer
    C->>F: SYN to 93.184.216.34 port 443
    F->>F: Outbound rule allows, create state entry
    F->>W: SYN
    W->>F: SYN-ACK
    F->>F: Matches state entry, allow
    F->>C: SYN-ACK
    W->>F: Unsolicited packet from another host
    F->>F: No matching state, drop
```

## Layers inspected by firewall type

```text
OSI layer        | Packet filter | Stateful | Circuit-level | Proxy/App | NGFW
-----------------+---------------+----------+---------------+-----------+------
7 Application    |               |          |               |    X      |  X
6 Presentation   |               |          |               |    X      |  X
5 Session        |               |          |      X        |    X      |  X
4 Transport      |      X        |    X     |      X        |    X      |  X
3 Network        |      X        |    X     |               |    X      |  X

Typical topology:
 [Internet]--[Edge FW]--+--[DMZ switch]--(Web)(Mail)
                        |
                        +--[Internal FW]--[LAN]--(Users)(DB)
```
