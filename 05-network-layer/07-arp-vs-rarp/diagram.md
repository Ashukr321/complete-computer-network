# ARP vs RARP — Diagrams

## 1. ARP request and reply

```mermaid
sequenceDiagram
    participant A as HostA_192_168_1_10
    participant SW as Switch
    participant B as HostB_192_168_1_20
    participant C as HostC_192_168_1_30
    A->>SW: ARP Request, dst FF-FF-FF-FF-FF-FF, who has 192.168.1.20
    SW->>B: flooded broadcast
    SW->>C: flooded broadcast
    Note over C: IP does not match, discard
    Note over B: Match, cache A IP and MAC
    B->>A: ARP Reply unicast, 192.168.1.20 is at BB-BB-BB-BB-BB-BB
    Note over A: Store in ARP cache, send IP packet
```
The request is broadcast to the whole segment; only the owner of the target IP replies, by unicast.

## 2. ARP spoofing (MITM)

```mermaid
flowchart LR
    V["Victim 192.168.1.10"] -->|"Traffic for gateway"| M["Attacker MAC EE-EE"]
    M -->|"Forwards"| G["Gateway 192.168.1.1"]
    M -.->|"Forged reply: 192.168.1.1 is at EE-EE"| V
    M -.->|"Forged reply: 192.168.1.10 is at EE-EE"| G
```
Poisoned caches make both sides send frames to the attacker. Dynamic ARP Inspection blocks this.

## 3. RARP

```mermaid
sequenceDiagram
    participant D as DisklessHost
    participant R as RARPServer
    D->>R: RARP Request broadcast, my MAC is 00-11-22-33-44-55, what is my IP
    R-->>D: RARP Reply, your IP is 192.168.1.50
```
Only an IP address is returned, and the server must be on the same LAN.

## 4. ARP packet inside an Ethernet frame

```text
 Ethernet header (14 B)
 +-------------------+-------------------+-----------+
 | Dst MAC (6)       | Src MAC (6)       | Type (2)  |  Type = 0x0806 ARP / 0x8035 RARP
 | FF:FF:FF:FF:FF:FF | AA:AA:AA:AA:AA:AA | 0x0806    |
 +-------------------+-------------------+-----------+
 ARP payload (28 B)
 0               8               16                              31
 +---------------+---------------+-------------------------------+
 |   Hardware Type = 1           |   Protocol Type = 0x0800      |
 +---------------+---------------+-------------------------------+
 | HLEN = 6      | PLEN = 4      |   Opcode (1 req, 2 reply)     |
 +---------------+---------------+-------------------------------+
 |              Sender MAC (6 bytes)                             |
 +                               +-------------------------------+
 |                               |   Sender IP (4 bytes)         |
 +-------------------------------+-------------------------------+
 |                               |   Target MAC (6 bytes)        |
 +-------------------------------+                               +
 |                                                               |
 +---------------------------------------------------------------+
 |              Target IP (4 bytes)                              |
 +---------------------------------------------------------------+
```
