# ICMP (Internet Control Message Protocol) — Diagrams

## 1. ICMP encapsulation and header

```text
+----------------------+--------------------------------------------+
| IPv4 header (20 B)   | ICMP message                               |
| Protocol = 1         | Type | Code | Checksum | Rest of header | Data |
+----------------------+--------------------------------------------+
                         1 B    1 B     2 B        4 B

Echo Request / Reply rest-of-header:
+-----------------+-----------------+
| Identifier (16) | Sequence # (16) |
+-----------------+-----------------+

Error message data:
+-------------------------------+-----------------------------+
| Original IP header (20+ B)    | First 8 bytes of payload    |
|                               | (e.g. UDP/TCP ports)        |
+-------------------------------+-----------------------------+
```

ICMP sits inside IP; error messages quote the offending packet so the sender can match it to a flow.

## 2. Ping

```mermaid
sequenceDiagram
    participant H as Host 192.168.1.10
    participant T as Target 8.8.8.8
    H->>T: ICMP Type 8 Echo Request, id 1, seq 1
    T-->>H: ICMP Type 0 Echo Reply, id 1, seq 1
    H->>T: ICMP Type 8 Echo Request, id 1, seq 2
    T-->>H: ICMP Type 0 Echo Reply, id 1, seq 2
    Note over H: Prints RTT, TTL and packet loss
```

Matching identifier and sequence numbers let ping compute round-trip time per probe.

## 3. Traceroute using TTL expiry (Linux UDP version)

```mermaid
sequenceDiagram
    participant S as Source
    participant R1 as Router 1
    participant R2 as Router 2
    participant D as Destination
    S->>R1: UDP probe to port 33434, TTL 1
    R1-->>S: ICMP Type 11 Time Exceeded from R1
    S->>R1: UDP probe to port 33435, TTL 2
    R1->>R2: Forwarded, TTL now 1
    R2-->>S: ICMP Type 11 Time Exceeded from R2
    S->>R1: UDP probe to port 33436, TTL 3
    R1->>R2: Forwarded, TTL 2
    R2->>D: Forwarded, TTL 1
    D-->>S: ICMP Type 3 Code 3 Port Unreachable, done
```

Each hop reveals itself when TTL hits zero; Windows tracert sends Echo Requests and ends on an Echo Reply instead.
