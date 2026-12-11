# SDN (Software-Defined Networking) — Diagrams

## 1. SDN architecture (three layers)

```mermaid
flowchart TB
    subgraph APP["Application layer"]
        A1["Load balancing app"]
        A2["Firewall / security app"]
        A3["Traffic engineering app"]
    end
    subgraph CTRL["Control layer"]
        C["SDN Controller (global network view)"]
    end
    subgraph DATA["Infrastructure / data plane"]
        S1["Switch 1"]
        S2["Switch 2"]
        S3["Switch 3"]
    end
    A1 -->|"Northbound API (REST)"| C
    A2 -->|"Northbound API (REST)"| C
    A3 -->|"Northbound API (REST)"| C
    C -->|"Southbound API (OpenFlow, NETCONF)"| S1
    C -->|"Southbound API"| S2
    C -->|"Southbound API"| S3
    S1 --- S2
    S2 --- S3
```

Applications talk to the controller; the controller programs the switches; switches only forward.

## 2. Reactive flow setup with OpenFlow

```mermaid
sequenceDiagram
    participant H1 as HostA
    participant SW as OpenFlowSwitch
    participant CT as Controller
    participant H2 as HostB
    H1->>SW: First packet to HostB
    Note over SW: Table miss - no matching flow entry
    SW->>CT: Packet-In (headers, ingress port)
    CT->>CT: Compute path using global topology
    CT->>SW: Flow-Mod (match dst HostB, action output port 2)
    CT->>SW: Packet-Out (forward the buffered packet)
    SW->>H2: Packet delivered
    H1->>SW: Next packets
    SW->>H2: Forwarded at line rate (no controller)
```

Only the first packet of a new flow visits the controller in reactive mode.

## 3. Traditional vs SDN device

```mermaid
flowchart LR
    subgraph T["Traditional router"]
        TC["Control plane (OSPF, BGP)"] --> TD["Data plane (ASIC)"]
    end
    subgraph S["SDN"]
        SC["Central controller"] --> SD1["Switch data plane"]
        SC --> SD2["Switch data plane"]
    end
```

Traditional devices each carry their own control plane; SDN moves it to one logical controller.

## 4. OpenFlow flow table entry

```text
+-----------------------+----------+----------+------------------------+----------+--------+
| Match fields          | Priority | Counters | Instructions / Actions | Timeouts | Cookie |
+-----------------------+----------+----------+------------------------+----------+--------+
| in_port=1,            | 100      | 1520 pkt | output:2               | idle=30  | 0x1A   |
| eth_type=0x0800,      |          | 1.9 MB   |                        | hard=300 |        |
| ip_dst=10.0.0.2       |          |          |                        |          |        |
+-----------------------+----------+----------+------------------------+----------+--------+
| * (table miss)        | 0        | ...      | CONTROLLER             | none     |        |
+-----------------------+----------+----------+------------------------+----------+--------+
```
