# Piggybacking

> Data Link Layer (OSI Layer 2) · Topic 8

## Definition

**Piggybacking** is the technique of **attaching an acknowledgment to an outgoing data frame/segment** instead of sending a separate control (ACK-only) frame. It is used in **full-duplex (bidirectional)** communication where both stations send data: when B must acknowledge A's frame and also has data of its own for A, B sends one frame that carries both its data and the ACK for A.

## How it works

1. Station A sends data frame `I(seq=0)` to B.
2. B receives it correctly. B now owes A an acknowledgment.
3. B starts an **ACK (piggyback) timer** instead of replying immediately.
4. **If B's network layer hands it data before the timer expires**, B sends a data frame with the `ack` field set (e.g. `I(seq=0, ack=1)`) — the ACK rides "piggyback" on the data.
5. **If the timer expires with no data to send**, B sends a **standalone ACK frame** so A does not time out and retransmit.
6. A reads the ack field of each incoming data frame and slides its sending window.

Every data frame therefore has two numbering fields: its own sequence number and the acknowledgment number for the reverse direction.

## Key concepts / types

### Frame contents with piggybacking

| Field | Meaning |
|-------|---------|
| seq | Sequence number of this frame's data |
| ack | Next sequence number expected from the other side (cumulative) |
| data | Payload |
| ACK flag / kind | Indicates the ack field is valid |

### The ACK timer trade-off

| Wait too short | Wait too long |
|----------------|---------------|
| Few chances to piggyback, many standalone ACKs | Sender's retransmission timer may fire, causing needless retransmissions |
| Lower efficiency | Higher latency, sender window stalls |

Rule: the ACK timer must be **much shorter than the sender's retransmission timeout**.

### Piggybacking in sliding-window data link protocols

- Classic textbook protocols (Tanenbaum's Protocol 4 one-bit sliding window, Protocol 5 Go-Back-N, Protocol 6 Selective Repeat) all piggyback: each frame carries `seq`, `ack` and `info`.
- HDLC I-frames carry **N(S)** (send sequence) and **N(R)** (receive sequence = next expected) — N(R) is the piggybacked ACK. When there is no data, a **Supervisory frame (RR = Receive Ready)** carries the ACK alone.

### Piggybacking in TCP

- Every TCP segment has a 32-bit acknowledgment number; once ESTABLISHED, **the ACK flag is set on every segment**, including data segments. So a server's HTTP response segment also acknowledges the client's request bytes.
- **Delayed ACK** (RFC 1122, RFC 9293) is TCP's ACK timer: the receiver may wait up to 500 ms (typically 40 ms on Linux, 200 ms on Windows) hoping to piggyback, and must ACK at least every second full-sized segment.
- Interaction with **Nagle's algorithm** can add latency (sender waits for ACK, receiver delays ACK); fixed with `TCP_NODELAY` or `TCP_QUICKACK`.

## Real-world example

An SSH session: you type a key, the client sends a 1-byte segment. The server's echo of that character goes back in a segment whose ack field acknowledges your keystroke — one segment instead of two (ACK + echo). Likewise in HTTP, the response's first segment acknowledges the request.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Fewer frames: saves bandwidth and per-frame overhead | Extra delay waiting for data (ACK timer) |
| Fewer interrupts / processing at both ends | Needs an extra timer and more complex logic |
| Better channel utilization in bidirectional traffic | Useless for one-way traffic (always times out) |
| Less congestion on the medium | If ACK is held too long, sender retransmits unnecessarily |

## Key points to remember

- Piggybacking = ACK carried inside a data frame going the other way.
- Requires full-duplex, bidirectional data flow.
- Receiver uses an ACK timer: data arrives in time -> piggyback; timer expires -> separate ACK.
- ACK timer must be shorter than the sender's retransmission timer.
- HDLC: N(R) in I-frames; RR S-frame when there is no data.
- TCP: ACK flag on all segments after the handshake; delayed ACK (max 500 ms, ACK every 2nd full segment) is the piggyback timer.
- Nagle + delayed ACK can cause ~40–200 ms stalls; `TCP_NODELAY` disables Nagle.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
