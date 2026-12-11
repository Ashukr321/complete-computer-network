# Tunneling — Diagrams

## 1. Site-to-site tunnel across the Internet

```mermaid
flowchart LR
    A["PC 10.1.0.5 (Delhi LAN)"] --> R1["Router R1 - tunnel entry, encapsulate"]
    R1 -->|"Outer IP: R1 public to R2 public"| NET["Public Internet (routes outer header only)"]
    NET --> R2["Router R2 - tunnel exit, decapsulate"]
    R2 --> B["Server 10.2.0.10 (Mumbai LAN)"]
```

The Internet sees only the public outer addresses; the private inner packet is hidden inside the tunnel payload.

## 2. Encapsulation and decapsulation sequence

```mermaid
sequenceDiagram
    participant H as HostA
    participant E1 as TunnelEntry
    participant I as Internet
    participant E2 as TunnelExit
    participant D as HostB
    H->>E1: Original packet (10.1.0.5 to 10.2.0.10)
    E1->>E1: Add GRE header, encrypt with ESP, add outer IP
    E1->>I: Outer packet (public IP 1 to public IP 2)
    I->>E2: Routed using outer header only
    E2->>E2: Verify, decrypt, strip outer and GRE headers
    E2->>D: Original packet delivered
```

## 3. SSH local port forwarding

```mermaid
flowchart LR
    L["Laptop app connects to localhost:8080"] --> S["ssh client (-L 8080:db:5432)"]
    S -->|"Encrypted SSH session on TCP 22"| B["Bastion host (sshd)"]
    B -->|"Plain TCP inside private network"| DB["db.internal:5432"]
```

Traffic is encrypted only between laptop and bastion; the last hop is plain TCP inside the private network.

## Packet layouts

```text
Original packet:
+-------------+--------------+------------------+
| Inner IP hdr| TCP/UDP hdr  | Data             |
+-------------+--------------+------------------+

IP-in-IP (protocol 4), +20 bytes:
+-------------+-------------+-----------------------------+
| Outer IP 20 | Inner IP    | TCP/UDP | Data              |
+-------------+-------------+-----------------------------+

GRE (protocol 47), +24 bytes:
+-------------+--------+-------------+--------------------+
| Outer IP 20 | GRE 4  | Inner IP    | TCP/UDP | Data     |
+-------------+--------+-------------+--------------------+

IPsec ESP tunnel mode:
+----------+-----+----+--------------------------------+-------------+---------+
| New IP   | ESP | IV | Inner IP | TCP | Data          | ESP trailer | ESP ICV |
+----------+-----+----+--------------------------------+-------------+---------+
                       |<-------- encrypted ------------------------>|
                 |<------------- authenticated --------------------->|

VXLAN (UDP 4789), +50 bytes:
+-----------+-------------+--------+----------+--------------------------+
| Outer Eth | Outer IP 20 | UDP 8  | VXLAN 8  | Inner Ethernet frame     |
| 14        |             |        | (VNI 24b)|                          |
+-----------+-------------+--------+----------+--------------------------+
```
