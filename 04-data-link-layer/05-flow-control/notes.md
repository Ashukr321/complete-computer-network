# Flow Control

> Data Link Layer (OSI Layer 2) · Topic 5

## Definition

**Flow control** is a set of techniques that prevents a **fast sender from overwhelming a slow receiver**. It limits how much data the sender may transmit before receiving an acknowledgment, matching the sending rate to the receiver's buffer and processing capacity. It is performed at the **data link layer** (e.g. HDLC) and the **transport layer** (TCP sliding window with the receive window `rwnd`).

Flow control is usually combined with **error control** (detecting lost/corrupted frames and retransmitting them), giving **ARQ (Automatic Repeat reQuest)** protocols.

| | Flow control | Congestion control |
|---|---|---|
| Protects | The **receiver** | The **network** (routers/links) |
| Scope | End-to-end between two hosts (or hop between two nodes at L2) | Whole path |
| TCP mechanism | Receive window (`rwnd`) advertised by receiver | Congestion window (`cwnd`) computed by sender |

## Why it is needed

- Receiver has a finite buffer; overflow means dropped frames and wasted retransmissions.
- Sender and receiver differ in speed (server vs IoT device, busy app not reading the socket).
- Without it, a link would be either underused (too cautious) or lossy (too aggressive).

## Key terms

| Term | Formula / meaning |
|------|-------------------|
| Transmission time `Tt` | Frame size / bandwidth = `L / B` |
| Propagation delay `Tp` | Distance / signal speed = `d / v` |
| `a` | `Tp / Tt` |
| RTT | `2 × Tp` (ignoring processing and ACK transmission time) |
| Efficiency `η` | Useful time / total cycle time |
| Throughput | `η × B` |
| Window size `N` | Frames that can be outstanding (sent, unacknowledged) |
| `m` | Bits in the sequence number field, giving numbers `0 … 2^m − 1` |

## Techniques

### 1. Stop-and-Wait

1. Sender sends **one** frame.
2. Waits for the ACK.
3. Only then sends the next frame.

Efficiency:

```
η = Tt / (Tt + 2Tp) = 1 / (1 + 2a)
```

Example: `B = 1 Mbps`, `L = 1000 bits` -> `Tt = 1 ms`; `Tp = 10 ms` -> `a = 10` -> `η = 1/21 ≈ 4.76%`. Very poor on long or fast links (large bandwidth-delay product).

Problems with plain Stop-and-Wait (no error control): lost frame -> deadlock (receiver waits forever), lost ACK -> sender waits forever, delayed ACK -> confusion.

### 2. Stop-and-Wait ARQ

Adds error control to Stop-and-Wait:
- **Timeout timer**: retransmit if no ACK before timeout (> RTT).
- **Sequence numbers 0 and 1** (1 bit, alternating bit protocol): the receiver detects duplicates when an ACK was lost and the frame was resent.
- **ACK numbers** name the next expected frame (ACK 1 after receiving frame 0).
- Sender window = 1, receiver window = 1. Efficiency still `1/(1+2a)`.

### 3. Sliding Window (concept)

The sender may have **N frames outstanding** without waiting for each ACK, keeping the pipe full. The **window slides forward** as ACKs arrive.

```
η = N / (1 + 2a)    if N < 1 + 2a
η = 1 (100%)        if N >= 1 + 2a
```

To achieve 100%, the window must cover the bandwidth-delay product: `N >= 1 + 2a`. Bits needed: `m = ceil(log2(1 + 2a))` for the window.

### 4. Go-Back-N ARQ

- Sender window `N = 2^m − 1`; **receiver window = 1** (accepts only in-order frames).
- Receiver discards out-of-order frames; sends **cumulative ACKs**.
- On timeout (or NAK) for frame `k`, the sender **retransmits frame k and all frames after it** that were already sent.
- One timer (for the oldest unacked frame) suffices.
- Why `2^m − 1` and not `2^m`: if all ACKs are lost and the window equals `2^m`, the receiver cannot tell retransmitted old frames from a new cycle with the same sequence numbers.

Example: `m = 3` -> sequence numbers 0–7, max window 7.

### 5. Selective Repeat ARQ

- Sender window = receiver window = **`2^(m−1)`** (half the sequence space).
- Receiver **buffers out-of-order** frames and acknowledges each individually (or sends NAK for missing one).
- Sender retransmits **only the lost/corrupted frame**.
- Needs a timer per frame, sorting/buffering at receiver: more complex.
- Why `2^(m−1)`: windows must not overlap between old and new cycles, otherwise a retransmitted old frame could be accepted as new.

Example: `m = 3` -> sequence numbers 0–7, window 4.

## Comparison table

| Feature | Stop-and-Wait ARQ | Go-Back-N ARQ | Selective Repeat ARQ |
|---------|-------------------|---------------|----------------------|
| Sender window | 1 | `2^m − 1` | `2^(m−1)` |
| Receiver window | 1 | 1 | `2^(m−1)` |
| Min sequence numbers | 2 (0,1) | `N + 1` | `2N` |
| Efficiency | `1/(1+2a)` | `N/(1+2a)` (max 1) | `N/(1+2a)` (max 1) |
| Retransmission on loss | The one frame | Lost frame + all after it | Only the lost frame |
| ACK type | Individual | Cumulative | Individual (selective) + NAK |
| Out-of-order frames | Not applicable | Discarded | Buffered |
| Receiver buffer | 1 frame | 1 frame | Window size |
| Timers | 1 | 1 (oldest) | One per frame |
| Complexity | Lowest | Medium | Highest |
| Bandwidth waste on errors | High (idle) | High on noisy links | Lowest |
| Best for | Short links, simple devices | Low error rate links | High error rate / long delay links |

## Flow control in TCP

- TCP uses a **byte-oriented sliding window**. The receiver advertises **`rwnd`** (16-bit Window field, scaled by the **Window Scale option**, RFC 7323, up to 1 GiB).
- Sender limit: `in-flight bytes <= min(rwnd, cwnd)`.
- **Zero window**: receiver buffer full -> `rwnd = 0`, sender stops and sends **window probes** (persist timer).
- Avoid **silly window syndrome**: Nagle's algorithm (sender) and Clark's solution / delayed ACK (receiver).
- TCP's retransmission is closer to Go-Back-N with cumulative ACKs, but **SACK** (RFC 2018) makes it behave like Selective Repeat.
- Link layer: Ethernet uses **PAUSE frames** (802.3x) / PFC for flow control; HDLC uses RR/RNR.

## Real-world example

Downloading a large file over a 100 Mbps link with 100 ms RTT: bandwidth-delay product = `100 Mbps × 0.1 s = 10 Mb ≈ 1.25 MB`. With the default 64 KB window (no scaling), throughput caps at `64 KB / 0.1 s ≈ 5.2 Mbps`. With window scaling allowing a 1.25 MB+ window, the link can be filled. If the receiving app is slow to read, `rwnd` shrinks and the sender slows down: flow control in action.

## Advantages / Disadvantages

| Technique | Advantage | Disadvantage |
|-----------|-----------|--------------|
| Stop-and-Wait | Very simple, tiny buffers | Wastes bandwidth when `a` is large |
| Go-Back-N | Pipelining, simple receiver | Retransmits good frames on error |
| Selective Repeat | Efficient on lossy links | Complex, large buffers, many timers |

## Key points to remember

- Flow control protects the **receiver**; congestion control protects the **network**.
- `a = Tp/Tt`; Stop-and-Wait `η = 1/(1+2a)`; sliding window `η = N/(1+2a)` capped at 1.
- For 100% utilization, `N >= 1 + 2a`.
- Stop-and-Wait ARQ: 1-bit sequence numbers, timeout, window 1/1.
- **GBN**: sender `2^m − 1`, receiver 1, cumulative ACK, resend from lost frame onward.
- **SR**: sender = receiver = `2^(m−1)`, buffer out-of-order, resend only lost frame.
- Sequence numbers needed: SW 2, GBN `N+1`, SR `2N`.
- TCP: receiver advertises `rwnd`, window scaling, zero-window probes, SACK.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
