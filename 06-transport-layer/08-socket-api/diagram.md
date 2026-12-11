# Socket API — Diagrams

## 1. Socket calls mapped to the TCP handshake and teardown

```mermaid
sequenceDiagram
    participant CA as Client app
    participant CK as Client kernel
    participant SK as Server kernel
    participant SA as Server app
    SA->>SK: socket, bind, listen(128)
    Note over SK: State LISTEN
    CA->>CK: socket, connect(server, 5000)
    CK->>SK: SYN
    Note over SK: Entry in SYN queue (SYN_RECV)
    SK->>CK: SYN-ACK
    CK->>SK: ACK
    CK-->>CA: connect returns 0 (ESTABLISHED)
    Note over SK: Moved to accept queue
    SA->>SK: accept
    SK-->>SA: new connected socket fd
    CA->>CK: send hello
    CK->>SK: Data segment
    SK-->>SA: recv returns hello
    CA->>CK: close
    CK->>SK: FIN
    SK-->>SA: recv returns 0 (EOF)
    SA->>SK: close
    SK->>CK: FIN
```

`connect` drives the handshake; `accept` only picks up a connection the kernel already completed.

## 2. TCP and UDP call sequences

```mermaid
flowchart TB
    subgraph TCPServer["TCP server"]
        S1["socket()"] --> S2["setsockopt(SO_REUSEADDR)"] --> S3["bind()"] --> S4["listen(backlog)"] --> S5["accept()"]
        S5 --> S6["recv() / send()"] --> S7["close() connection socket"]
        S7 -->|"next client"| S5
    end
    subgraph TCPClient["TCP client"]
        C1["socket()"] --> C2["connect() sends SYN"] --> C3["send() / recv()"] --> C4["close() sends FIN"]
    end
    subgraph UDPPair["UDP"]
        U1["server: socket, bind"] --> U2["recvfrom()"] --> U3["sendto(addr)"]
        U3 --> U2
        U4["client: socket"] --> U5["sendto(server)"] --> U6["recvfrom()"]
    end
    C2 -.->|"3-way handshake"| S5
```

TCP needs listen/accept and gives a new socket per client; UDP uses one socket and the address travels with each datagram.

## 3. SYN queue and accept queue on the listening socket

```mermaid
flowchart LR
    A["Client SYN"] --> B{"SYN queue full?"}
    B -- "Yes" --> C["SYN cookie or drop"]
    B -- "No" --> D["SYN queue, state SYN_RECV, send SYN-ACK"]
    D --> E["Client ACK arrives"]
    E --> F{"Accept queue full? limit min(backlog, somaxconn)"}
    F -- "Yes" --> G["Drop ACK, client retries"]
    F -- "No" --> H["Accept queue, ESTABLISHED"]
    H --> I["accept() returns new fd"]
```

A slow `accept` loop fills the accept queue; check with `ss -lnt` (Recv-Q) and `netstat -s` (ListenOverflows).

## Blocking vs multiplexed server

```text
Thread per connection (blocking)        Event loop (epoll / kqueue)
--------------------------------        ----------------------------
thread 1: recv(c1) ...sleeping          epoll_wait() -> [c3 readable, c7 writable]
thread 2: recv(c2) ...sleeping            handle c3: recv, process
thread 3: send(c3) ...sleeping            handle c7: send pending bytes
   10k connections = 10k threads        epoll_wait() again
   (memory, context switches)              10k connections = 1 thread
```

## Byte order of port 5000 (0x1388)

```text
                 address:  +0   +1
host x86 (LE) memory:      88   13     port as a plain short
network order (BE):        13   88     after htons(5000), what goes on the wire
```
