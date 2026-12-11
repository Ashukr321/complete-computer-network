# Principles of Layering — Diagrams

## 1. Virtual (peer-to-peer) vs actual communication

```mermaid
flowchart LR
    subgraph HA["Host A"]
        A4["Application"] --> A3["Transport"] --> A2["Network"] --> A1["Data link"] --> A0["Physical"]
    end
    subgraph HB["Host B"]
        B0["Physical"] --> B1["Data link"] --> B2["Network"] --> B3["Transport"] --> B4["Application"]
    end
    A0 -->|"actual bits on the medium"| B0
    A4 -.->|"app protocol (virtual)"| B4
    A3 -.->|"TCP (virtual)"| B3
    A2 -.->|"IP (virtual)"| B2
    A1 -.->|"Ethernet (virtual)"| B1
```

Dotted lines are logical peer protocols; the only real path is down the stack on A, across the physical link, and up the stack on B.

## 2. Encapsulation: PDU and SDU

```text
Layer N+1 PDU                     [ DATA                         ]
                                         |  (becomes SDU of layer N)
Transport  (segment)        [ TCP H | DATA                         ]
Network    (packet)    [ IP H | TCP H | DATA                         ]
Data link  (frame) [ETH H | IP H | TCP H | DATA                      | FCS ]
Physical           Preamble+SFD + bits ...

Sizes for 1000 B of data:
  TCP 20 + IP 20 + ETH 14 + FCS 4 = 58 B overhead
  Frame = 1058 B  -> efficiency 1000/1058 = 94.5%
```

Each layer treats everything from above as opaque payload and adds its own control information.

## 3. Service primitives for a confirmed CONNECT

```mermaid
sequenceDiagram
    participant UA as User A (layer N+1)
    participant PA as Provider A (layer N)
    participant PB as Provider B (layer N)
    participant UB as User B (layer N+1)
    UA->>PA: CONNECT.request
    PA->>PB: Connection request PDU
    PB->>UB: CONNECT.indication
    UB->>PB: CONNECT.response (accept)
    PB->>PA: Connection accepted PDU
    PA->>UA: CONNECT.confirm
    Note over UA,UB: Unconfirmed service (e.g. DATA) uses only request and indication
```

In sockets terms: connect() is the request, the arriving SYN the indication, accept() the response, and connect() returning the confirm.

## 4. Service, interface, protocol

```mermaid
flowchart TB
    subgraph H1["Host 1"]
        U1["Layer N+1"] -->|"interface at SAP"| L1["Layer N"]
    end
    subgraph H2["Host 2"]
        U2["Layer N+1"] -->|"interface at SAP"| L2["Layer N"]
    end
    L1 <-->|"layer N protocol (peer rules)"| L2
    L1 -.->|"service offered upward"| U1
```

Services and interfaces are vertical; protocols are horizontal between peers.
