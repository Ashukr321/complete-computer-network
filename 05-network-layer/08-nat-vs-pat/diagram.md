# NAT vs PAT — Diagrams

## 1. PAT translation flow

```mermaid
sequenceDiagram
    participant H as Host192_168_1_10
    participant R as PATRouter
    participant S as Server142_250_183_14
    H->>R: src 192.168.1.10:51000 dst 142.250.183.14:443
    Note over R: Rewrite source, add table entry
    R->>S: src 203.0.113.5:51000 dst 142.250.183.14:443
    S-->>R: src 142.250.183.14:443 dst 203.0.113.5:51000
    Note over R: Lookup 203.0.113.5:51000 in table
    R-->>H: src 142.250.183.14:443 dst 192.168.1.10:51000
```
The router rewrites the source on the way out and the destination on the way back.

## 2. Static vs Dynamic vs PAT

```mermaid
flowchart LR
    subgraph Static["Static NAT, 1 to 1 fixed"]
        A1["192.168.1.10"] --> P1["203.0.113.10"]
        A2["192.168.1.11"] --> P2["203.0.113.11"]
    end
    subgraph Dynamic["Dynamic NAT, pool"]
        B1["192.168.1.20"] --> Q["Pool 203.0.113.20 to .22"]
        B2["192.168.1.21"] --> Q
    end
    subgraph PAT["PAT overload, many to 1"]
        C1["192.168.1.30:51000"] --> R1["203.0.113.5:51000"]
        C2["192.168.1.31:51000"] --> R2["203.0.113.5:51001"]
        C3["192.168.1.32:40000"] --> R3["203.0.113.5:40000"]
    end
```
PAT uses unique source ports to share a single public address.

## 3. Translation table and port forwarding

```text
  LAN 192.168.1.0/24                 Router                    Internet
 +----------------+        inside +-----------+ outside
 | 192.168.1.10   |---------------| PAT       |-------------- 203.0.113.5 (public)
 | 192.168.1.15   |               | NAT table |
 | 192.168.1.50 web|              +-----------+
 +----------------+

 PAT table
 +-------+---------------------+--------------------+---------------------+
 | Proto | Inside local        | Inside global      | Outside global      |
 +-------+---------------------+--------------------+---------------------+
 | TCP   | 192.168.1.10:51000  | 203.0.113.5:51000  | 142.250.183.14:443  |
 | TCP   | 192.168.1.15:51000  | 203.0.113.5:51001  | 142.250.183.14:443  |
 | TCP   | 192.168.1.50:80     | 203.0.113.5:8080   | *  (static forward) |
 +-------+---------------------+--------------------+---------------------+
```
The last row is a port-forward: inbound to 203.0.113.5:8080 reaches the internal web server.
