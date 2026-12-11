# TCP/IP Model — Diagrams

## 1. OSI to TCP/IP mapping

```mermaid
flowchart LR
    subgraph OSI["OSI model"]
        O7["7 Application"]
        O6["6 Presentation"]
        O5["5 Session"]
        O4["4 Transport"]
        O3["3 Network"]
        O2["2 Data Link"]
        O1["1 Physical"]
    end
    subgraph TCPIP["TCP/IP model"]
        T4["Application: HTTP, DNS, SMTP, SSH"]
        T3["Transport: TCP, UDP"]
        T2["Internet: IP, ICMP, IGMP"]
        T1["Link: Ethernet, Wi-Fi, ARP"]
    end
    O7 --> T4
    O6 --> T4
    O5 --> T4
    O4 --> T3
    O3 --> T2
    O2 --> T1
    O1 --> T1
```

Three OSI upper layers collapse into Application; the two lowest collapse into Link.

## 2. Encapsulation with PDU names

```text
Application      [                 HTTP DATA                 ]          -> Data / Message
Transport        [TCP HDR][        HTTP DATA                 ]          -> Segment
Internet   [IP HDR][TCP HDR][      HTTP DATA                 ]          -> Packet
Link [ETH HDR][IP HDR][TCP HDR][   HTTP DATA                 ][FCS]     -> Frame
Physical  0101100101110100101010010101010100101110101001...             -> Bits

ETH HDR = dst MAC(6) src MAC(6) EtherType(2)   FCS = CRC-32 (4 bytes)
IP HDR  = src/dst IP, TTL, protocol (6=TCP)    TCP HDR = src/dst port, seq, ack
```

Each layer adds its own header (Link also adds a trailer); the receiver strips them in reverse order.

## 3. End-to-end data flow when loading a webpage

```mermaid
sequenceDiagram
    participant B as Browser
    participant D as DNS resolver
    participant R as Router and NAT
    participant S as Web server
    B->>D: DNS query A www.example.com over UDP 53
    D-->>B: IP 93.184.215.14
    B->>R: Frame to gateway MAC carrying TCP SYN to port 443
    R->>S: Packet forwarded, TTL decremented, new MAC header
    S-->>B: SYN-ACK
    B->>S: ACK, then TLS ClientHello
    S-->>B: ServerHello, certificate, Finished
    B->>S: Encrypted HTTP GET /
    S-->>B: Encrypted HTTP 200 OK with HTML
    Note over B: Parse HTML, fetch CSS, JS, images
```

DNS, then TCP, then TLS, then HTTP: every step travels down the sender's stack and up the receiver's.
