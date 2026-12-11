# FTP (File Transfer Protocol)

> Application Layer (OSI Layer 7) · Topic 12

## Definition

**FTP** is an application-layer, client-server protocol for transferring files between hosts over TCP, defined in **RFC 959** (1985). It uses **two separate TCP connections**:

- **Control connection** — server port **21**; carries commands and replies; stays open for the whole session (persistent).
- **Data connection** — carries file contents and directory listings; opened per transfer (non-persistent). In **active mode** the server uses source port **20**.

Because control info travels on a separate connection, FTP is said to send control **out-of-band**. FTP is **stateful** (server tracks current directory, login, transfer mode). Plain FTP sends usernames and passwords in **clear text**.

## How it works

1. Client opens a TCP connection to server port 21 (control).
2. Server sends `220` greeting. Client sends `USER name` → `331`, then `PASS secret` → `230 Login successful`.
3. Client sets transfer type (`TYPE I` binary / `TYPE A` ASCII) and mode (`PORT` for active or `PASV` for passive).
4. For each listing or file transfer, a **new data connection** is established; the command (`LIST`, `RETR`, `STOR`) is sent on control.
5. Data flows; the data connection closes at end of file; server replies `226 Transfer complete` on control.
6. Client sends `QUIT` → `221 Goodbye`.

### Active vs passive mode

| Feature | Active (PORT) | Passive (PASV / EPSV) |
|---|---|---|
| Who opens data connection | **Server** connects to client | **Client** connects to server |
| Server data port | 20 | Random high port (server-chosen) |
| Client data port | Random port N > 1023 announced via PORT | Random high port |
| Command | `PORT h1,h2,h3,h4,p1,p2` | `PASV` → `227 Entering Passive Mode (h1,h2,h3,h4,p1,p2)` |
| Firewall/NAT friendliness | Poor — inbound connection to client is blocked by client firewalls/NAT | Good for client; server must open a passive port range |
| Default in | Classic CLI clients (Windows `ftp.exe` only supports active) | Browsers, FileZilla, most modern clients |

Port encoding: port = **p1 x 256 + p2**. Example `(192,168,1,5,195,80)` → port 195 x 256 + 80 = 50000.

IPv6/NAT-friendly variants: `EPRT` and `EPSV` (RFC 2428).

## Key concepts / types

### Using the FTP client (terminal)

```text
C:\> ftp ftp.example.com          # connect directly (Windows/Linux/macOS)
Connected to ftp.example.com.
220 (vsFTPd 3.0.5)
Name: alice
331 Please specify the password.
Password:
230 Login successful.
ftp>                              # now in FTP client mode

# or start client first, then connect:
C:\> ftp
ftp> open ftp.example.com 21
ftp> user alice                   # (re)login if needed
ftp> bye                          # or quit — closes session and exits
```

Anonymous FTP: username `anonymous` (or `ftp`), any email as password.

### Client commands (what you type at `ftp>`)

| Command | Action | Raw protocol command sent |
|---|---|---|
| `open host [port]` | Connect to server | (TCP connect) |
| `user name` | Log in | USER, PASS |
| `ls` / `dir` | List remote directory (`dir` = long format) | NLST / LIST |
| `pwd` | Show remote current directory | PWD |
| `cd dir` | Change remote directory | CWD |
| `lcd dir` | Change local directory | (local) |
| `get remote [local]` | Download one file | RETR |
| `put local [remote]` | Upload one file | STOR |
| `mget *.txt` | Download multiple files | NLST + RETR each |
| `mput *.log` | Upload multiple files | STOR each |
| `prompt` | Toggle per-file confirmation for mget/mput | (local) |
| `mkdir dir` | Create remote directory | MKD |
| `rmdir dir` | Remove remote directory | RMD |
| `delete file` | Delete remote file | DELE |
| `mdelete *.tmp` | Delete multiple files | DELE each |
| `rename old new` | Rename remote file | RNFR + RNTO |
| `binary` | Binary (image) transfer mode — use for zip, exe, images | TYPE I |
| `ascii` | Text mode, converts line endings (CRLF/LF) | TYPE A |
| `passive` | Toggle passive mode (Linux/macOS clients) | PASV / EPSV |
| `status` | Show current settings | (local) |
| `hash` | Print # for each block transferred | (local) |
| `!cmd` | Run a local shell command | (local) |
| `close` / `disconnect` | End session, stay in ftp> | QUIT |
| `bye` / `quit` | End session and exit client | QUIT |
| `help` / `?` | List commands | (local) |

### Raw protocol commands (RFC 959)

| Command | Meaning |
|---|---|
| USER / PASS | Username / password |
| ACCT | Account info (rare) |
| CWD / CDUP / PWD | Change dir / parent dir / print dir |
| LIST / NLST | Detailed / names-only listing (over data connection) |
| RETR file | Retrieve (download) file |
| STOR file | Store (upload) file |
| APPE | Append to file |
| DELE | Delete file |
| MKD / RMD | Make / remove directory |
| RNFR / RNTO | Rename from / rename to |
| TYPE A / TYPE I | ASCII / binary (image) |
| MODE S/B/C | Stream / block / compressed (stream is default) |
| PORT / EPRT | Active mode: tell server client IP and port |
| PASV / EPSV | Passive mode: ask server for a port |
| REST | Restart transfer at offset (resume) |
| SIZE / MDTM | File size / modification time (RFC 3659) |
| SYST / STAT / NOOP | System type / status / keep-alive |
| AUTH TLS | Upgrade to FTPS (explicit) |
| QUIT | Log out |

### Reply codes

| Code | Meaning |
|---|---|
| 1xx | Positive preliminary (e.g., **150** File status okay, opening data connection; 125 Data connection already open) |
| 2xx | Positive completion: **200** Command OK, **220** Service ready, **221** Goodbye, **226** Closing data connection / transfer complete, **227** Entering Passive Mode, **230** User logged in, **250** File action OK, **257** "PATHNAME" created |
| 3xx | Positive intermediate: **331** Username OK, need password, **350** Pending further info (after RNFR/REST) |
| 4xx | Transient negative: **421** Service not available, **425** Can't open data connection, **426** Connection closed, transfer aborted, **450** File unavailable (busy) |
| 5xx | Permanent negative: **500** Syntax error, **502** Command not implemented, **530** Not logged in, **550** File unavailable / permission denied, **553** File name not allowed |

### FTP vs SFTP vs FTPS

| Feature | FTP | FTPS (FTP over TLS) | SFTP (SSH File Transfer Protocol) |
|---|---|---|---|
| Based on | FTP (RFC 959) | FTP + TLS (RFC 4217) | SSH (a subsystem, not FTP at all) |
| Ports | 21 control + 20 / passive range | Explicit: 21 with `AUTH TLS`; Implicit: 990 (+ 989 data) | 22 only |
| Connections | 2 (control + data) | 2 (control + data) | 1 (multiplexed channel) |
| Encryption | None | TLS for control and data | SSH encryption for everything |
| Authentication | Password (cleartext) | Password + X.509 certificates | Password or SSH keys |
| Firewall friendliness | Poor (dynamic ports) | Worse (firewall cannot read encrypted PORT/PASV) | Excellent (single port) |
| Typical use | Legacy, public anonymous mirrors | Enterprises needing FTP compatibility + TLS | Modern secure transfers, Linux servers |

Also: **TFTP** (UDP 69, no auth) and **SCP** (SSH copy, port 22, no directory operations).

## Real-world example

A web developer uploads site files to shared hosting: FileZilla connects to `ftp.host.com:21` using **explicit FTPS**, in **passive** mode because the developer is behind home NAT. Each `put` (`STOR`) opens a new data connection to a port in the server's passive range (e.g., 40000–40100). A nightly job on a Linux server instead uses `sftp backup@10.0.0.5` with SSH keys on port 22.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Simple, universally supported | Plaintext credentials and data |
| Resume large transfers (REST) | Two connections complicate firewalls/NAT |
| Directory operations, batch transfers (mget/mput) | Active mode often blocked |
| Anonymous public distribution | No built-in integrity check; browsers removed FTP support (Chrome 95 / Firefox 90) |

## Key points to remember

- RFC 959; TCP; control port 21 (persistent), data port 20 in active mode (non-persistent, one per transfer/listing).
- Out-of-band control; stateful server.
- Active: server connects to client (PORT). Passive: client connects to server (PASV) — use passive behind NAT/firewall.
- PORT/PASV port = p1 x 256 + p2.
- Use `binary` for non-text files; `ascii` mode corrupts binaries.
- `get`=RETR, `put`=STOR, `ls`=NLST, `dir`=LIST, `cd`=CWD, `mkdir`=MKD, `rename`=RNFR+RNTO, `bye`=QUIT.
- Key replies: 220 ready, 331 need password, 230 logged in, 150 opening data, 226 complete, 227 passive, 425 can't open data connection, 530 not logged in, 550 not found/denied.
- SFTP (22, SSH) is not FTP; FTPS is FTP + TLS (21 explicit / 990 implicit).

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
