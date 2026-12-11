# DHCP — Diagrams

## 1. DORA process

```mermaid
sequenceDiagram
    participant C as Client
    participant S as DHCPServer
    Note over C: No IP yet, uses 0.0.0.0
    C->>S: DHCPDISCOVER broadcast, 0.0.0.0:68 to 255.255.255.255:67
    S-->>C: DHCPOFFER yiaddr 192.168.1.50, mask, gateway, DNS, lease 24h
    C->>S: DHCPREQUEST broadcast, I accept offer from this server
    S-->>C: DHCPACK lease confirmed
    Note over C: ARP probe for conflict, then use 192.168.1.50
    Note over C,S: At T1 (50 percent) unicast REQUEST then ACK to renew
```
Four messages; Discover and Request are broadcasts because the client has no address yet.

## 2. Lease lifecycle

```mermaid
stateDiagram-v2
    [*] --> INIT
    INIT --> SELECTING: send DISCOVER
    SELECTING --> REQUESTING: OFFER received, send REQUEST
    REQUESTING --> BOUND: ACK
    REQUESTING --> INIT: NAK or DECLINE
    BOUND --> RENEWING: T1 reached, unicast REQUEST
    RENEWING --> BOUND: ACK
    RENEWING --> REBINDING: T2 reached, broadcast REQUEST
    REBINDING --> BOUND: ACK
    REBINDING --> INIT: lease expired or NAK
    BOUND --> [*]: RELEASE
```
Client state machine from RFC 2131.

## 3. Relay agent across subnets

```mermaid
flowchart LR
    C["Client in VLAN 10"] -->|"Broadcast DISCOVER"| R["Router relay agent 10.10.10.1"]
    R -->|"Unicast to server, giaddr 10.10.10.1"| S["DHCP server 10.0.0.5"]
    S -->|"Unicast OFFER to relay"| R
    R -->|"Forward OFFER to client"| C
```
The relay sets giaddr so the server selects the 10.10.10.0/24 scope.

## 4. Timeline of a lease

```text
 0%                 50% (T1)              87.5% (T2)       100%
 |-------------------|----------------------|----------------|
 ACK: BOUND          RENEWING:              REBINDING:       EXPIRED:
                     unicast REQUEST        broadcast        stop using IP,
                     to same server         REQUEST to any   restart DORA
                                            server

 Example lease = 8 h  ->  T1 = 4 h, T2 = 7 h
```
