# FTP (File Transfer Protocol) — Diagrams

## 1. Two connections: control and data

```mermaid
flowchart LR
    subgraph Client
        UI["User interface"] --> CPI["Control process"]
        CDT["Data transfer process"]
    end
    subgraph Server
        SPI["Control process (port 21)"]
        SDT["Data transfer process (port 20 or passive port)"]
    end
    CPI <-->|"Control connection: commands and replies (persistent)"| SPI
    CDT <-->|"Data connection: files and listings (one per transfer)"| SDT
```

Commands travel on port 21 for the whole session; each file or listing uses a separate data connection.

## 2. Active mode

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: TCP connect from port 50000 to port 21
    S-->>C: 220 Service ready
    C->>S: USER alice
    S-->>C: 331 Password required
    C->>S: PASS ******
    S-->>C: 230 Logged in
    C->>S: PORT 192,168,1,5,195,81 (client listens on 50001)
    S-->>C: 200 PORT command successful
    C->>S: RETR report.pdf
    S->>C: Server opens data connection from port 20 to client 50001
    S-->>C: 150 Opening BINARY mode data connection
    S->>C: File bytes
    S-->>C: 226 Transfer complete
```

The server initiates the data connection, which client-side firewalls and NAT often block.

## 3. Passive mode

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: TCP connect to port 21, login (USER / PASS)
    S-->>C: 230 Logged in
    C->>S: PASV
    S-->>C: 227 Entering Passive Mode (203,0,113,10,156,64)
    Note over S: Server listens on 156 x 256 + 64 = 40000
    C->>S: Client opens data connection to port 40000
    C->>S: STOR backup.zip
    S-->>C: 150 Ok to send data
    C->>S: File bytes
    S-->>C: 226 Transfer complete
    C->>S: QUIT
    S-->>C: 221 Goodbye
```

The client initiates both connections, so it works behind NAT; the server must allow its passive port range.

## Port usage summary

```text
ACTIVE MODE                                  PASSIVE MODE
Client                     Server            Client                     Server
 N (> 1023)  -- control -->  21              N (> 1023)  -- control -->  21
 N+1          <-- data -----  20              N+1          -- data ----->  P (random, > 1023)
 (server connects in)                         (client connects out)

PORT/PASV argument: h1,h2,h3,h4,p1,p2  ->  IP = h1.h2.h3.h4,  port = p1*256 + p2
```
