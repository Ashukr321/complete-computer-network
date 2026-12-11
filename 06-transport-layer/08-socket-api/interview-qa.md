# Socket API — Interview Questions & Answers

## Basic

### Q1. What is a socket?
An OS-provided endpoint for network communication, identified by IP address, port and protocol, and exposed to programs as a descriptor (a file descriptor on Unix, a `SOCKET` handle on Windows). The Berkeley/POSIX sockets API is the standard interface to create and use them.

### Q2. What is the 5-tuple and why does it matter?
`(protocol, src IP, src port, dst IP, dst port)`. It uniquely identifies a TCP connection, so a server listening on one port can hold many connections at once: each differs in the client IP or client port.

### Q3. List the call sequence for a TCP server and a TCP client.
Server: `socket` -> `bind` -> `listen` -> `accept` -> `recv`/`send` -> `close`. Client: `socket` -> `connect` -> `send`/`recv` -> `close`. The client usually does not call `bind`; the kernel assigns an ephemeral port during `connect`.

### Q4. Difference between `SOCK_STREAM`, `SOCK_DGRAM` and `SOCK_RAW`?
`SOCK_STREAM`: reliable, ordered byte stream with no message boundaries (TCP). `SOCK_DGRAM`: unreliable, message-oriented datagrams with boundaries preserved (UDP). `SOCK_RAW`: direct access to IP packets, the app builds headers (ping, traceroute, packet tools), needs root or `CAP_NET_RAW`.

### Q5. Why do we use `htons` and `ntohs`?
Network protocols use big-endian byte order, while x86/ARM hosts are usually little-endian. `htons` converts a 16-bit value (port) from host to network order and `ntohs` back; `htonl`/`ntohl` do 32-bit values (IPv4 addresses). Port 5000 (`0x1388`) must go on the wire as bytes `13 88`.

## Intermediate

### Q6. Which socket call triggers the 3-way handshake, and what does `accept()` do?
`connect()` on the client sends the SYN and returns once SYN-ACK is received and ACK sent. On the server, the kernel completes the handshake by itself after `listen()`. `accept()` sends nothing; it removes an already established connection from the accept queue and returns a new socket for it.

### Q7. Explain the SYN queue, the accept queue and the `backlog` argument.
The SYN queue holds half-open connections (SYN received, SYN-ACK sent, state SYN_RECV), sized by `tcp_max_syn_backlog`, protected by SYN cookies. The accept queue holds fully established connections waiting for `accept()`; on Linux its size is `min(backlog, net.core.somaxconn)`. If it is full, the final ACK is dropped, so clients see retransmission delays.

### Q8. What is the difference between `close()` and `shutdown()`?
`close()` releases the descriptor; the FIN is sent only when the last reference is closed, and if unread data remains in the receive buffer Linux sends RST instead. `shutdown(SHUT_WR)` sends FIN immediately regardless of other references and still allows reading (half-close). `shutdown` does not free the descriptor; you still call `close`.

### Q9. What do `SO_REUSEADDR`, `SO_KEEPALIVE`, `TCP_NODELAY` and `SO_RCVBUF` do?
`SO_REUSEADDR`: allow `bind` to a port that has connections in TIME_WAIT (fast server restart). `SO_KEEPALIVE`: send keepalive probes on idle connections to detect dead peers. `TCP_NODELAY`: disable Nagle so small writes go out immediately. `SO_RCVBUF`: size of the receive buffer, which bounds the advertised window and so throughput (`rwnd / RTT`).

### Q10. Compare `select`, `poll`, `epoll`, `kqueue` and IOCP.
All let one thread wait for many sockets. `select` uses fixed-size bitmaps (usually 1024 fds) rebuilt every call and scans O(n). `poll` removes the limit but still scans O(n). `epoll` (Linux) and `kqueue` (BSD/macOS) register interest once and return only ready descriptors, O(ready), so they scale to 100k+ connections. IOCP (Windows) is completion-based: you start an operation and get notified when it has finished.

## Advanced

### Q11. `recv` on a TCP socket returned only part of a message the peer sent with one `send`. Is this a bug?
No. TCP is a byte stream with no message boundaries; data can be split or merged by segmentation, buffering and the receive window. The application must frame messages (length prefix or delimiter) and loop on `recv` until the whole message is read. Similarly `send` may write only part of the buffer, so loop (or use Python `sendall`).

### Q12. A client gets `ECONNREFUSED` while another gets `ETIMEDOUT` connecting to the same server port. What is the difference?
`ECONNREFUSED`: the server host answered the SYN with RST, meaning it is reachable but nothing listens on that port (or the service is down). `ETIMEDOUT`: no reply to SYN retries at all, typically a firewall silently dropping packets, a wrong IP or a host that is down. The first is an application problem, the second a network/firewall problem.

### Q13. A server under load sees clients occasionally taking 1 s or 3 s extra to connect, while CPU is low. `ss -lnt` shows Recv-Q 129 and Send-Q 128 on the listening socket. Diagnose and fix.
For a listening socket, Recv-Q is the current accept queue length and Send-Q its limit, so the queue is full. The kernel drops the client's final ACK (and new SYNs), so clients wait for SYN or SYN-ACK retransmission (1 s, then 3 s total). Fix: call `listen` with a larger backlog and raise `net.core.somaxconn`, and make the accept loop faster (dedicated acceptor, epoll, more workers, `SO_REUSEPORT`). `netstat -s | grep -i listen` shows overflow counters.

### Q14. A process crashes with no error message when writing to a socket after the peer disconnected. Why, and how do you handle it?
After the peer resets the connection, `send` fails with `EPIPE` and the kernel also delivers `SIGPIPE`, whose default action is to terminate the process silently. Ignore it (`signal(SIGPIPE, SIG_IGN)`), use `send(..., MSG_NOSIGNAL)` on Linux or `SO_NOSIGPIPE` on macOS, and then handle the `EPIPE`/`ECONNRESET` error code. Python ignores SIGPIPE by default and raises `BrokenPipeError`.

### Q15. You port a Linux socket server to Windows. What must change?
Call `WSAStartup(MAKEWORD(2,2), ...)` before any socket call and `WSACleanup` at exit; use the `SOCKET` type and check for `INVALID_SOCKET` / `SOCKET_ERROR` instead of `-1`; close with `closesocket`, not `close`; read errors with `WSAGetLastError()` (e.g. `WSAEWOULDBLOCK`, `WSAECONNRESET`) instead of `errno`; set non-blocking with `ioctlsocket(FIONBIO)`; `shutdown` uses `SD_SEND`; replace epoll with IOCP or `WSAPoll`; link `Ws2_32.lib`; and use `SO_EXCLUSIVEADDRUSE` rather than `SO_REUSEADDR` to avoid port hijacking.
