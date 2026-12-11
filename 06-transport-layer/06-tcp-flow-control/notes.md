# TCP Flow Control

> Transport Layer (OSI Layer 4) · Topic 6

Related: [Transport Layer](../01-transport-layer/notes.md) · [TCP Timers](../05-tcp-timers/notes.md) · [TCP Congestion Control](../07-tcp-congestion-control/notes.md) · [Flow Control (Data Link)](../../04-data-link-layer/05-flow-control/notes.md) · [Pipelining](../../04-data-link-layer/09-pipelining/notes.md)

## Definition

**TCP flow control** is a receiver-driven mechanism that stops a fast sender from overflowing the receiver's buffer. Every segment the receiver sends carries a 16-bit **Window** field (the **receive window, `rwnd`**) that says how many more bytes, counted from the acknowledgment number, it is willing to accept. The sender must never have more unacknowledged bytes in flight than that.

It is a **byte-oriented sliding window**: the window slides forward as ACKs arrive (left edge moves) and opens or closes as the receiving application reads data (right edge moves).

Flow control protects the **receiver** (end host). Congestion control protects the **network**. The sender obeys both: `send window = min(rwnd, cwnd)`.

## How it works

### Receiver side

The receiver keeps a receive buffer of size `RcvBuffer` and two pointers:

| Pointer | Meaning |
|---------|---------|
| `LastByteRead` | Last byte the application has read out of the buffer |
| `LastByteRcvd` | Last in-order byte that has arrived from the network |

```text
rwnd = RcvBuffer - (LastByteRcvd - LastByteRead)

            RcvBuffer
 |<------------------------------------------>|
 | read by app | buffered, unread | free space |
 ^             ^                  ^            ^
             LastByteRead     LastByteRcvd
                               |<--- rwnd --->|
```

Out-of-order data held in the buffer also consumes space, so real stacks subtract it too.

### Sender side

The sender keeps a send buffer with three pointers:

| Pointer | Meaning |
|---------|---------|
| `LastByteAcked` | Highest byte cumulatively ACKed (RFC 793: `SND.UNA - 1`) |
| `LastByteSent` | Highest byte transmitted (`SND.NXT - 1`) |
| `LastByteWritten` | Highest byte the application has written into the send buffer |

```text
 acked & freed | sent, not ACKed  | written, not sent  | empty
---------------+------------------+--------------------+-------
               ^                  ^                    ^
         LastByteAcked      LastByteSent        LastByteWritten

bytes in flight  = LastByteSent - LastByteAcked
effective window = min(rwnd, cwnd) - (LastByteSent - LastByteAcked)
```

The sender may transmit at most `effective window` new bytes. If the application writes faster than this (`LastByteWritten - LastByteAcked` reaches the send-buffer size), `send()` blocks (or returns `EAGAIN` on a non-blocking socket).

### Step by step

1. During the handshake each side announces its initial window (and the window scale option, if any).
2. Sender transmits up to `min(rwnd, cwnd)` bytes without waiting.
3. Receiver puts data in its buffer, ACKs it, and advertises the new `rwnd` in that ACK.
4. Each ACK moves the sender's left edge (`LastByteAcked`) forward; the right edge is `ACK number + rwnd`.
5. When the application reads, `LastByteRead` advances and the receiver advertises a larger window (a **window update**).
6. If the buffer fills, the receiver advertises `rwnd = 0`; the sender stops and starts the **persist timer**.

## Worked byte-level example

`RcvBuffer = 4000 B`, `MSS = 1000 B`, `cwnd = 5000 B`, bytes numbered from 1 for simplicity.

| Event | Receiver state | Sender state |
|-------|----------------|--------------|
| Sender has written bytes 1 to 6000 | | `LastByteWritten = 6000` |
| Sender sends bytes 1 to 3000 | | `LastByteSent = 3000` |
| Bytes 1 to 2000 arrive, app reads 1 to 500 | `LastByteRcvd = 2000`, `LastByteRead = 500` | |
| Receiver computes window | `rwnd = 4000 - (2000 - 500) = 2500` | |
| ACK = 2001, Win = 2500 arrives | | `LastByteAcked = 2000` |
| Sender computes window | | in flight = `3000 - 2000 = 1000`; effective = `min(2500, 5000) - 1000 = 1500` |
| Sender sends 3001 to 4500 | | `LastByteSent = 4500`, right edge = `2001 + 2500 - 1 = 4500` |

Check: if everything arrives and the app reads nothing more, the buffer holds bytes 501 to 4500 = 4000 bytes = full, so the receiver will advertise `rwnd = 0`. The window was exactly right.

## Key concepts / types

### Window scaling (RFC 7323)

The Window field is 16 bits, so max `rwnd = 65,535 B`. That caps throughput at `rwnd / RTT`:

```text
max throughput = rwnd / RTT
65,535 B / 0.100 s = 655,350 B/s = about 5.24 Mbit/s   (no matter how fast the link is)
```

The **Window Scale option** (sent only in SYN and SYN-ACK; both sides must send it) gives a shift count `S` (0 to 14). Real window = `Window field x 2^S`.

```text
Max = 65,535 x 2^14 = 1,073,725,440 B  (about 1 GiB)

Need for 1 Gbit/s, 100 ms RTT:
BDP = 1e9 / 8 x 0.1 = 12,500,000 B
12,500,000 / 65,535 = 190.7  ->  need 2^8 = 256  ->  S = 8
65,535 x 256 = 16,776,960 B  >= 12.5 MB  OK
```

Linux autotunes buffers with `net.ipv4.tcp_rmem` / `tcp_wmem` (min, default, max) and `net.ipv4.tcp_window_scaling = 1` (default on). A middlebox that strips the option from the SYN silently caps the connection at 64 KB.

### Zero window and the persist timer

1. Receiver buffer is full, so it sends `Win = 0`.
2. Sender stops sending new data and starts the **persist timer**.
3. When the app reads, the receiver sends a window update. That is a pure ACK, which is not itself ACKed, so it can be lost, leading to deadlock.
4. On persist timer expiry the sender sends a **zero window probe** (ZWP), typically 1 byte of new data or a segment with `SEQ = SND.UNA - 1`, which forces an ACK carrying the current window.
5. The probe interval backs off exponentially (like RTO), and probing continues as long as the receiver answers. See [TCP Timers](../05-tcp-timers/notes.md).

### Silly Window Syndrome (SWS)

Data is sent in tiny segments, so 40 bytes of header (20 IP + 20 TCP) carry a few bytes of payload. A 1-byte payload is a 41-byte packet: about 2.4 % efficiency.

| Cause | Side | Fix |
|-------|------|-----|
| App reads 1 byte at a time, receiver advertises each tiny freed space | Receiver | **Clark's solution**: advertise 0 until the free space is at least `min(MSS, RcvBuffer / 2)` |
| App writes 1 byte at a time, sender sends each immediately | Sender | **Nagle's algorithm** (RFC 896) |
| Receiver ACKs every tiny segment | Receiver | **Delayed ACK** (wait up to 500 ms, ACK every 2nd full segment) |

**Nagle's algorithm** (sender):

```text
if there is new data to send:
    if available data >= MSS and window >= MSS:
        send a full segment now
    else if there is no unACKed data in flight:
        send now (even if small)
    else:
        buffer it until an ACK arrives or a full MSS accumulates
```

So at most one small segment is outstanding per RTT. Great for Telnet-style keystrokes on WANs; bad for latency-sensitive request/response.

**Nagle + delayed ACK deadlock-ish stall** (write-write-read pattern):

1. Client writes a 200 B header, then a 300 B body (two `send()` calls).
2. The header goes out immediately (nothing in flight).
3. The body is held by Nagle because the header is unACKed.
4. The server cannot respond until it has the body, so it has no data to piggyback on and waits for the delayed-ACK timer (40 ms on Linux, up to 200 ms elsewhere).
5. Only then does the ACK arrive, releasing the body. Every request pays about 40 to 200 ms.

Fixes: write the whole message in one call (`writev`, buffer in user space), set `TCP_NODELAY`, or use `TCP_CORK` / `MSG_MORE` on Linux to coalesce deliberately.

```c
int one = 1;
setsockopt(fd, IPPROTO_TCP, TCP_NODELAY, &one, sizeof one);   /* disable Nagle */
```

```python
sock.setsockopt(socket.IPPROTO_TCP, socket.TCP_NODELAY, 1)
```

### Flow control vs congestion control

| Aspect | Flow control | Congestion control |
|--------|--------------|--------------------|
| Protects | Receiver buffer | Network (routers, links) |
| Window | `rwnd` | `cwnd` |
| Who sets it | Receiver, explicitly in every segment | Sender, inferred from loss / delay / ECN |
| Signal | Window field in TCP header | Timeout, 3 dup ACKs, ECN, RTT increase |
| Scope | End to end, one connection | Shared bottleneck, all flows |
| Zero value | Yes (`rwnd = 0`, persist timer) | Never below 1 MSS |
| Header field | Yes (16 bit + scale) | No, kept only in sender state |

## Real-world example

A file download over a 100 Mbit/s, 80 ms RTT path stalls at about 6.5 Mbit/s. A packet capture shows the server never has more than 65,535 bytes in flight and the client's SYN has no Window Scale option. `65,535 x 8 / 0.08 = 6.55 Mbit/s`, exactly the observed rate: the path is **receive-window limited**, not congestion limited. Enabling window scaling (or fixing the firewall that strips it) lets the window grow to the BDP: `100e6 / 8 x 0.08 = 1,000,000 B`.

In Wireshark look for `[TCP ZeroWindow]`, `[TCP ZeroWindowProbe]`, `[TCP Window Full]` and `[TCP Window Update]`; they point to a slow-reading application, not a network problem.

## Advantages / Disadvantages

| Advantage | Disadvantage |
|-----------|--------------|
| Receiver never drops data for lack of buffer | 16-bit field needs scaling for high BDP paths |
| Explicit, per-segment and cheap (no extra packets) | Window updates are unreliable, so persist timer is needed |
| Lets the sender pipeline many segments | Small windows or slow apps cap throughput at `rwnd / RTT` |
| Adapts to how fast the application reads | SWS fixes (Nagle, delayed ACK) add latency |

## Key points to remember

- `rwnd = RcvBuffer - (LastByteRcvd - LastByteRead)`, advertised in every segment.
- Bytes in flight `= LastByteSent - LastByteAcked`; effective window `= min(rwnd, cwnd) - in flight`.
- Max throughput of one connection is `window / RTT`; without scaling, 64 KB / RTT.
- Window scale: shift 0 to 14, only in SYN/SYN-ACK, max about 1 GiB.
- Zero window: sender stops, persist timer sends probes so a lost window update cannot deadlock.
- SWS: Clark (receiver waits for `min(MSS, buffer/2)`), Nagle (sender), delayed ACK.
- Nagle + delayed ACK stalls write-write-read patterns; use `TCP_NODELAY` or one write per message.
- Flow control = receiver/endpoint; congestion control = network.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
