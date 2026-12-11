# Piggybacking — Interview Questions & Answers

## Basic

### Q1. What is piggybacking?
Attaching the acknowledgment for received data to an outgoing data frame in the reverse direction, instead of sending a separate ACK frame. It reduces the number of frames in bidirectional communication.

### Q2. What condition is required for piggybacking?
Full-duplex, two-way data flow: the receiver must have its own data to send back. With one-way traffic there is nothing to piggyback on and the receiver must send standalone ACKs.

### Q3. Which fields does a piggybacked frame carry?
Its own sequence number, an acknowledgment number (next frame expected from the peer), the data, and a checksum. In HDLC these are N(S) and N(R) in the I-frame control field.

### Q4. What are the main advantages of piggybacking?
Better bandwidth utilization (fewer frames and headers), less processing and fewer interrupts, and lower channel load in bidirectional traffic.

### Q5. What are its disadvantages?
Added acknowledgment delay, an extra timer and more complexity, and risk of sender timeouts if the ACK is held too long. It gives no benefit for unidirectional transfer.

## Intermediate

### Q6. Explain the ACK timer and how to choose its value.
After receiving a frame, the receiver waits a short time for outgoing data. If data arrives, the ACK is piggybacked; otherwise a standalone ACK is sent when the timer expires. It must be well below the sender's retransmission timeout: too short loses piggyback opportunities, too long triggers spurious retransmissions and stalls the sender window.

### Q7. How does TCP implement piggybacking?
After the handshake every TCP segment has the ACK flag set and a valid acknowledgment number, so data segments always carry ACKs. TCP's **delayed ACK** (RFC 1122) lets the receiver wait up to 500 ms (commonly 40 ms Linux, 200 ms Windows) to piggyback, but it must ACK at least every second full-sized segment.

### Q8. How is piggybacking done in HDLC?
I-frames carry N(S) and N(R); N(R) acknowledges all frames up to N(R)-1. When a station has no I-frame to send, it sends an S-frame RR (Receive Ready) with N(R), or RNR (Receive Not Ready) to pause the sender.

### Q9. Is piggybacking used with Stop-and-Wait, Go-Back-N and Selective Repeat?
Yes. In bidirectional versions of all three sliding-window protocols each frame carries an ack field. In Go-Back-N the piggybacked ack is cumulative; in Selective Repeat the receiver may also send a NAK for a missing frame.

### Q10. Does piggybacking reduce throughput or latency?
It improves effective throughput (less overhead) but can increase per-frame ACK latency by up to the ACK timer value. The design goal is to balance these via the timer.

## Advanced

### Q11. A request/response app over TCP shows 40 ms (Linux) or 200 ms (Windows) latency spikes. Why?
Classic interaction between **Nagle's algorithm** and **delayed ACK**: the sender holds a small second write until the previous data is ACKed, while the receiver delays the ACK hoping to piggyback it on a response that cannot be generated until the second write arrives. Fix: set `TCP_NODELAY` on the sender, combine writes into one, or use `TCP_QUICKACK` on Linux.

### Q12. In a bulk one-way download, is piggybacking useful? What does TCP do?
No; the receiver has no data to send back. TCP sends pure ACKs, but delayed ACK still halves ACK count (one ACK per two segments). Further ACK reduction (ACK thinning, GRO/LRO effects) helps CPU but can slow congestion-window growth since cwnd increases per ACK.

### Q13. Design question: how would you choose the ACK timer for a satellite link with RTT 600 ms?
Keep the ACK timer a small fraction of the RTO (RTO is at least RTT plus variance, i.e. well above 600 ms). A timer of tens of milliseconds still gives piggyback chances for interactive traffic without risking timeouts. Also use a large window (pipelining) so the sender is not blocked waiting for ACKs at all.

### Q14. Can a lost piggybacked frame cause problems for both directions?
Yes. Losing one frame loses both the data and the ACK it carried. The data is retransmitted by its sender; the ACK information is recovered because acks are cumulative — the next frame (or a standalone ACK) carries the same or a higher ack number. So no special recovery is needed beyond normal ARQ.
