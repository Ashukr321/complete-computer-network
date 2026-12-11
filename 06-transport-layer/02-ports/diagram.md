# Ports — Diagrams

## 1. Multiplexing and demultiplexing

```mermaid
flowchart LR
    subgraph Client["Client 192.168.1.10"]
        B1["Browser tab 1 port 52001"]
        B2["Browser tab 2 port 52002"]
        SP["Spotify port 53000"]
    end
    T["Transport layer mux, IP layer, NIC"]
    B1 --> T
    B2 --> T
    SP --> T
    T -->|"Internet"| S
    subgraph S["Server 93.184.215.14"]
        D["Demux by 4-tuple"] --> W["Web server listening on 443"]
    end
```
Each application socket gets its own port; the receiver delivers segments to the correct socket using port numbers.

## 2. Client-server port usage

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    Note over S: bind and listen on TCP 443
    Note over C: OS picks ephemeral port 51514
    C->>S: SYN src 51514 dst 443
    S-->>C: SYN-ACK src 443 dst 51514
    C->>S: ACK, then data
    Note over C,S: Connection id is TCP, 192.168.1.10, 51514, 93.184.215.14, 443
```
Server uses a fixed well-known port; client uses a temporary ephemeral port.

## 3. Port ranges and header location

```text
 0          1023 1024                    49151 49152          65535
 |-- well-known --|------- registered ----------|--- dynamic ----|
   (system svcs)     (IANA-registered apps)       (ephemeral)

 Port fields are the first 32 bits of both TCP and UDP headers:
 0                   15 16                  31
 +---------------------+---------------------+
 |   Source Port (16)  | Destination Port(16)|
 +---------------------+---------------------+
 |        rest of TCP or UDP header ...      |

 Socket     = IP + port              e.g. 192.168.1.10:51514
 Connection = proto + 2 sockets      e.g. TCP 192.168.1.10:51514 <-> 93.184.215.14:443
```
