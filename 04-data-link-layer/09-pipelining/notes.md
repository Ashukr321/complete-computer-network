# Pipelining

> Data Link Layer (OSI Layer 2) · Topic 9

## Definition

**Pipelining** is a technique in which the sender transmits **multiple packets (a window of up to N unacknowledged packets) without waiting for each acknowledgment**. It fills the "pipe" between sender and receiver, unlike **Stop-and-Wait**, where the sender idles for a full round-trip after every packet. It underlies sliding-window protocols — **Go-Back-N (GBN)** and **Selective Repeat (SR)** — TCP, and application-level request pipelining such as **HTTP/1.1 pipelining**.

## How it works

1. Sender keeps a **window** of size N: sequence numbers `base` to `base+N-1` may be outstanding.
2. It sends packets back-to-back as long as the window is not full.
3. As ACKs arrive, `base` advances and new packets are sent (window **slides**).
4. Lost/corrupt packets are detected by **timeouts** (or duplicate ACKs/NAKs) and retransmitted according to GBN or SR rules.
5. Sequence numbers must have a range larger than the window, and both sides need **buffers** for outstanding/out-of-order packets.

## Key concepts / types

### Utilization math

Let `L` = packet size (bits), `R` = link rate (bps), `RTT` = round-trip time, `N` = window size.

- Transmission time: `d_trans = L / R`
- Stop-and-Wait: `U = (L/R) / (RTT + L/R)`
- Pipelined (window N): `U = N·(L/R) / (RTT + L/R)` (capped at 1)
- Window for 100% utilization: `N ≥ (RTT + L/R) / (L/R) ≈ 1 + 2a`, where `a = d_prop / d_trans`
- Equivalent: window in bytes ≥ **bandwidth-delay product** `R × RTT`

**Worked example** (Kurose & Ross): `L = 8000 bits`, `R = 1 Gbps`, `RTT = 30 ms`.

| Scheme | Calculation | Utilization | Throughput |
|--------|-------------|-------------|------------|
| Stop-and-Wait | 0.008 / 30.008 | 0.00027 (0.027%) | ~267 kbps |
| Pipelined N = 3 | 3 × 0.008 / 30.008 | 0.0008 | ~800 kbps |
| Pipelined N = 3751 | 3751 × 0.008 / 30.008 | ≈ 1.0 | ~1 Gbps |

### Go-Back-N vs Selective Repeat

| Feature | Go-Back-N | Selective Repeat |
|---------|-----------|------------------|
| Sender window | N | N |
| Receiver window | 1 (accept in-order only) | N (buffers out-of-order) |
| ACK type | Cumulative | Individual per packet |
| Timer | One for oldest unACKed packet | One per packet |
| On loss | Resend lost packet and all after it | Resend only lost packet |
| Max window (k-bit seq) | 2^k − 1 | 2^(k−1) |
| Best when | Low error rate, simple receiver | High error rate / high BDP |

TCP is a hybrid: cumulative ACKs like GBN, but buffers out-of-order data and (with SACK, RFC 2018) retransmits selectively.

### HTTP/1.1 pipelining vs HTTP/2 multiplexing

| Aspect | HTTP/1.0 | HTTP/1.1 persistent | HTTP/1.1 pipelining | HTTP/2 (RFC 9113) | HTTP/3 (RFC 9114) |
|--------|----------|---------------------|---------------------|-------------------|-------------------|
| Connection | New per request | Reused | Reused | One per origin | QUIC over UDP |
| Requests in flight | 1 | 1 at a time | Many, sent back-to-back | Many, interleaved streams | Many streams |
| Response order | – | – | Must match request order (FIFO) | Any order (stream IDs) | Any order |
| HOL blocking | – | – | Yes, application level | Solved at HTTP layer, remains at TCP layer | Solved (per-stream loss recovery) |

**HTTP pipelining** never became widely used: a slow first response blocks all later ones (**head-of-line blocking**), only idempotent methods are safe to pipeline, and buggy proxies broke it. Browsers disabled it; HTTP/2 replaced it with **binary framing and multiplexed streams** on one TCP connection. HTTP/3 over QUIC also removes TCP-level HOL blocking.

## Real-world example

Downloading a large file over a 100 Mbps link with 80 ms RTT: BDP = 100e6 × 0.08 = 8 Mb = **1 MB**. With the classic 64 KB TCP window (no window scaling) throughput is capped at 64 KB / 0.08 s ≈ 6.5 Mbps. With window scaling (RFC 7323) and a ≥ 1 MB window, TCP pipelines enough data to fill the link.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Much higher link utilization on high-latency links | Needs larger sequence-number space |
| Higher throughput | Sender/receiver buffers required |
| Lower total transfer time | More complex error recovery (GBN/SR) |
| Amortizes RTT over many packets | Loss in GBN causes many retransmissions; HOL blocking in HTTP/1.1 |

## Key points to remember

- Pipelining = multiple outstanding unACKed packets; Stop-and-Wait = window of 1.
- `U = N·(L/R) / (RTT + L/R)`; full utilization when window ≥ bandwidth-delay product.
- GBN: cumulative ACK, receiver window 1, resend everything after loss, window ≤ 2^k − 1.
- SR: per-packet ACK and timer, buffer out-of-order, window ≤ 2^(k−1).
- TCP uses pipelining with cumulative ACK + SACK + window scaling.
- HTTP/1.1 pipelining: FIFO responses -> HOL blocking, disabled in browsers.
- HTTP/2: multiplexed streams over one TCP connection; HTTP/3: QUIC removes transport HOL.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
