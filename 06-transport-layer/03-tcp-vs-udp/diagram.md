# TCP vs UDP — Diagrams

## 1. TCP connection lifecycle

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    Note over C,S: 3-way handshake
    C->>S: SYN seq=x
    S-->>C: SYN-ACK seq=y ack=x+1
    C->>S: ACK ack=y+1
    Note over C,S: Data transfer with ACKs
    C->>S: Data seq=x+1, 100 bytes
    S-->>C: ACK ack=x+101, window 64000
    Note over C,S: 4-way teardown
    C->>S: FIN
    S-->>C: ACK
    S->>C: FIN
    C-->>S: ACK
    Note over C: TIME_WAIT for 2 MSL
```
TCP sets up state before data and tears it down afterward.

## 2. UDP exchange

```mermaid
sequenceDiagram
    participant C as Client
    participant S as DNSServer
    C->>S: UDP datagram, query example.com A, port 53
    S-->>C: UDP datagram, answer 93.184.215.14
    Note over C: No handshake, no ACK, app retries on timeout
```
UDP sends independent datagrams with no connection state.

## 3. Choosing a protocol

```mermaid
flowchart TD
    Q1["Must every byte arrive, in order?"] -->|"Yes"| Q2["Need low latency, many streams, mobility?"]
    Q1 -->|"No, late data is useless"| U["UDP: VoIP, gaming, live video"]
    Q2 -->|"Yes"| Q["QUIC over UDP: HTTP/3"]
    Q2 -->|"No"| T["TCP: web, email, SSH, file transfer"]
    Q1 -->|"Tiny request and response or multicast"| U2["UDP: DNS, DHCP, NTP"]
```
Rule of thumb for picking a transport.

## 4. Header comparison

```text
 TCP header: 20-60 bytes
 +----------------+----------------+
 |  Source Port   |   Dest Port    |   4 B
 +----------------+----------------+
 |         Sequence Number         |   4 B
 +---------------------------------+
 |      Acknowledgment Number      |   4 B
 +------+------+--------+----------+
 |Offset| Rsvd | Flags  |  Window  |   4 B
 +------+------+--------+----------+
 |   Checksum     | Urgent Pointer |   4 B
 +----------------+----------------+
 |       Options (0-40 B)          |
 +---------------------------------+

 UDP header: 8 bytes
 +----------------+----------------+
 |  Source Port   |   Dest Port    |   4 B
 +----------------+----------------+
 |    Length      |   Checksum     |   4 B
 +----------------+----------------+

 Encapsulation:
 [ Ethernet 14 B | IPv4 20 B | TCP 20 B | data ]   proto = 6
 [ Ethernet 14 B | IPv4 20 B | UDP 8 B  | data ]   proto = 17
 [ Ethernet 14 B | IPv4 20 B | UDP 8 B  | QUIC (encrypted) | HTTP/3 ]
```
