# FTP (File Transfer Protocol) — Interview Questions & Answers

## Basic

### Q1. What is FTP and which ports does it use?
File Transfer Protocol (RFC 959) is a TCP-based client-server protocol for transferring files. It uses port 21 for the control connection and port 20 for the data connection in active mode (passive mode uses a server-chosen high port).

### Q2. Why does FTP use two connections?
Separating control (commands/replies) from data (file contents) lets the control channel stay open for the whole session while a new data connection is made per transfer, and allows commands like ABOR during a transfer. This is called out-of-band control.

### Q3. How do you enter and exit FTP client mode from a terminal?
Run `ftp hostname` (or `ftp`, then `open hostname`), enter username and password at the prompts, and you get the `ftp>` prompt. Use `bye` or `quit` to end the session and exit; `close` disconnects but stays in the client.

### Q4. Name common FTP client commands.
`ls`/`dir` (list), `cd`, `pwd`, `lcd` (local dir), `get`/`put` (single file), `mget`/`mput` (multiple), `mkdir`, `rmdir`, `delete`, `rename`, `binary`/`ascii`, `passive`, `bye`.

### Q5. What is anonymous FTP?
Public access where the user logs in as `anonymous` (or `ftp`) with an email address as password, usually with read-only access to a public directory. Used historically for software mirrors.

## Intermediate

### Q6. Explain active vs passive FTP.
| Active | Passive |
|---|---|
| Client sends PORT with its IP and port | Client sends PASV |
| Server connects from port 20 to the client | Server replies 227 with IP/port; client connects to it |
| Blocked by client firewall/NAT | Works behind client NAT; server needs passive port range open |

### Q7. Map client commands to protocol commands.
`get` → RETR, `put` → STOR, `ls` → NLST, `dir` → LIST, `cd` → CWD, `pwd` → PWD, `mkdir` → MKD, `rmdir` → RMD, `delete` → DELE, `rename` → RNFR + RNTO, `binary` → TYPE I, `ascii` → TYPE A, `bye` → QUIT, login → USER + PASS.

### Q8. What is the difference between binary and ASCII mode?
ASCII (TYPE A) converts line endings between systems (CRLF on the wire), suitable only for plain text. Binary (TYPE I, image) transfers bytes unchanged. Transferring a zip, image or executable in ASCII mode corrupts it.

### Q9. Explain these reply codes: 220, 331, 230, 150, 226, 227, 425, 530, 550.
220 service ready; 331 user OK, need password; 230 logged in; 150 opening data connection; 226 transfer complete, closing data connection; 227 entering passive mode; 425 can't open data connection; 530 not logged in; 550 file unavailable or permission denied.

### Q10. FTP vs SFTP vs FTPS?
FTP: plaintext, ports 21/20. FTPS: FTP secured with TLS — explicit (`AUTH TLS` on 21) or implicit (990). SFTP: a completely different protocol running as an SSH subsystem on port 22, single connection, supports key authentication. SFTP is usually preferred for firewall simplicity.

## Advanced

### Q11. Login works but `ls` hangs then fails with "425 Can't open data connection". Why?
The control connection (21) is fine but the data connection is blocked. In active mode the client's firewall/NAT blocks the server's inbound connection — switch to passive. In passive mode the server firewall may not allow the passive port range, or the server advertises its private IP in the 227 reply (configure the external/masquerade address, e.g., `pasv_address` in vsftpd).

### Q12. Why does FTPS cause more firewall problems than plain FTP?
Stateful firewalls use an FTP helper (ALG) that reads PORT/PASV commands on port 21 to open data ports dynamically. With TLS the control channel is encrypted, so the firewall cannot see the ports; you must statically open the passive port range.

### Q13. A file downloaded via FTP is slightly larger and corrupted. What happened?
It was transferred in ASCII mode, which converted LF to CRLF bytes inside binary data. Re-transfer with `binary` (TYPE I). Modern clients default to binary or auto-detect.

### Q14. How would you securely replace an old FTP server used by partners?
Move to SFTP (port 22) with per-partner accounts, SSH key authentication, chroot jails, and restricted permissions; or FTPS with TLS 1.2+ if partners require FTP compatibility. Disable anonymous login, restrict source IPs, log transfers, and plan a migration window with a fixed passive range if FTPS is kept.

### Q15. How do you resume an interrupted large download?
The client sends `REST offset` (server replies 350) followed by `RETR file`, and the server starts sending from that byte offset. Clients use `reget` or auto-resume; `SIZE` (RFC 3659) helps determine the offset. Requires binary mode for correct offsets.
