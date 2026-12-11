# Error Control

> Data Link Layer (OSI Layer 2) · Topic 6

## Definition

**Error control** is the set of mechanisms that let a receiver **detect** and either **correct** or **request retransmission** of data corrupted or lost during transmission. It is performed mainly at the **Data Link layer** (per hop, e.g. Ethernet CRC, HDLC/802.11 ARQ) and the **Transport layer** (end to end, e.g. TCP checksum + retransmission). The two strategies are:

- **Error detection + retransmission (ARQ – Automatic Repeat reQuest)**: detect, then ask the sender to resend.
- **Forward Error Correction (FEC)**: add enough redundancy for the receiver to fix errors itself without retransmission.

## How it works

1. Sender computes **redundant bits** from the data (parity, checksum, CRC or Hamming bits) and appends them.
2. Data + redundancy travels over a noisy channel; some bits may flip (noise, interference, attenuation).
3. Receiver recomputes the check over what it received:
   - Match → accept, send **ACK** (in ARQ systems).
   - Mismatch → **discard** and send **NAK** or stay silent so the sender **times out**, or **correct** the bits using FEC.
4. Sender retransmits frames that were negatively acknowledged or timed out (ARQ), using **sequence numbers** to avoid duplicates.

## Key concepts / types

### Types of errors

| Type | Description | Typical cause |
|---|---|---|
| **Single-bit error** | Only one bit in the data unit changes (0→1 or 1→0) | Rare in serial links; more in parallel transmission |
| **Burst error** | Two or more bits changed; length is measured from the first to the last corrupted bit (bits between may be intact) | Impulse noise; most common in practice, especially at high data rates |

### Error detection methods

| Method | How it works | Detects | Misses |
|---|---|---|---|
| **Simple (1D) parity** | Add 1 bit so number of 1s is even (even parity) or odd | All odd-number bit errors | Any even number of flipped bits |
| **2D parity** | Arrange data in rows; parity per row and per column | All 1-, 2-, 3-bit errors; can **correct** single-bit errors | Some 4-bit errors in rectangle pattern |
| **Checksum** | Sum 16-bit words with **one's complement** arithmetic, send complement of sum; receiver sums all including checksum → result must be all 1s (complement 0) | Most errors; used by IPv4 header, TCP, UDP, ICMP (RFC 1071) | Reordered words, errors that cancel out |
| **CRC (Cyclic Redundancy Check)** | Treat data as a polynomial, divide (modulo-2, XOR) by a generator polynomial, append remainder | All single-bit, all double-bit (with good generator), all odd errors (if generator has factor x+1), all bursts ≤ r bits (r = degree) | Very rare patterns that are multiples of the generator |

Common CRCs: CRC-32 (Ethernet FCS, Wi-Fi, ZIP), CRC-16-CCITT (HDLC, PPP default), CRC-8.

### Checksum example (8-bit words for simplicity)

```text
Data words:   10110011, 01101010
Sum:          1 00011101  -> wrap carry: 00011101 + 1 = 00011110
Checksum:     complement = 11100001
Receiver:     10110011 + 01101010 + 11100001 = all 1s (11111111) -> complement 0 -> OK
```

### CRC worked example

Data = `100100`, generator = `1101` (x^3 + x^2 + 1, degree r = 3).

1. Append r = 3 zeros: `100100000`.
2. Divide by `1101` using modulo-2 (XOR, no borrows):

```text
           111101          <- quotient (discarded)
        ____________
  1101 ) 100100000
         1101
         ----
          1000
          1101
          ----
           1010
           1101
           ----
            1110
            1101
            ----
             0110
             0000          <- leading bit 0, so XOR with 0000
             ----
              1100
              1101
              ----
               001         <- remainder = CRC
```

3. Transmitted codeword = data + remainder = `100100` `001` → **`100100001`**.
4. Receiver divides `100100001` by `1101`; remainder **000** → no error detected. Any non-zero remainder → error.

### Error correction

- **Hamming distance** d(x,y) = number of differing bits. To **detect** s errors need minimum distance d_min ≥ s + 1; to **correct** t errors need d_min ≥ 2t + 1.
- **Hamming code**: for m data bits, choose r parity bits such that **2^r ≥ m + r + 1**. Parity bits sit at positions 1, 2, 4, 8, ... Each parity bit covers positions whose binary index has that bit set. Corrects **single-bit** errors (SEC); extended Hamming adds a bit for double-error detection (SECDED, used in ECC RAM).

#### Hamming(7,4) example (even parity)

Data bits `1 0 1 1` placed at positions 3, 5, 6, 7.

| Position | 1 (P1) | 2 (P2) | 3 (D) | 4 (P4) | 5 (D) | 6 (D) | 7 (D) |
|---|---|---|---|---|---|---|---|
| Value | 0 | 1 | 1 | 0 | 0 | 1 | 1 |

- P1 covers 1,3,5,7 → 1+0+1 = 2 (even) → P1 = 0
- P2 covers 2,3,6,7 → 1+1+1 = 3 → P2 = 1
- P4 covers 4,5,6,7 → 0+1+1 = 2 → P4 = 0
- Codeword sent: **`0110011`**

Suppose bit 6 flips → received `0110001`.
- Check P1 (1,3,5,7): 0,1,0,1 → even → 0
- Check P2 (2,3,6,7): 1,1,0,1 → odd → 1
- Check P4 (4,5,6,7): 0,0,0,1 → odd → 1
- Syndrome P4 P2 P1 = `110` = **6** → flip bit 6 → corrected `0110011`.

### FEC in practice

| Code | Used in |
|---|---|
| Reed-Solomon | CDs/DVDs, QR codes, DSL, satellite, RAID 6 |
| Convolutional + Viterbi | GSM, satellite, older Wi-Fi |
| LDPC | Wi-Fi 802.11n/ac/ax, 5G data channels, 10GBASE-T, DVB-S2 |
| Turbo codes | 3G/4G LTE |
| Polar codes | 5G control channels |

FEC is preferred when retransmission is costly or impossible: real-time voice/video, satellite links (long RTT), broadcast, storage.

### ARQ (retransmission) protocols – linked with flow control

| Protocol | Sender window | Receiver window | On error/loss | Efficiency |
|---|---|---|---|---|
| **Stop-and-Wait ARQ** | 1 | 1 | Timeout → resend the frame; 1-bit sequence numbers (0/1) | Low on long/fast links: U = 1 / (1 + 2a), a = Tprop / Ttrans |
| **Go-Back-N ARQ** | up to 2^m − 1 | 1 (in-order only) | Resend lost frame **and all frames after it**; cumulative ACKs | Good; wastes bandwidth on errors |
| **Selective Repeat ARQ** | up to 2^(m−1) | up to 2^(m−1) | Resend **only** the lost/damaged frame (NAK/SREJ); receiver buffers out-of-order frames | Best; more complex, more buffer |

m = number of sequence-number bits. The window size limits prevent the receiver confusing a new frame with a retransmitted old one. TCP uses a hybrid: cumulative ACKs (like GBN) plus SACK (like SR), fast retransmit on 3 duplicate ACKs.

### Error control vs flow control

| Aspect | Error control | Flow control |
|---|---|---|
| Goal | Deliver data **correctly** (detect/correct/retransmit corrupted or lost data) | Prevent a fast sender from **overwhelming** a slow receiver |
| Mechanisms | Parity, checksum, CRC, Hamming/FEC, ACK/NAK, timeouts, retransmission | Stop-and-wait, sliding window, receiver window (TCP rwnd), PAUSE frames |
| Trigger | Corruption or loss | Receiver buffer/processing capacity |
| Layers | Data link and transport | Data link and transport |
| Relationship | ARQ protocols (stop-and-wait, GBN, SR) implement **both** at once: the window controls flow, ACK/timeouts handle errors | |

## Real-world example

An Ethernet frame carries a 4-byte CRC-32 FCS; the receiving NIC silently drops corrupted frames (detection only). TCP above it notices the missing segment via duplicate ACKs or a timeout and retransmits (ARQ). Wi-Fi uses LDPC FEC to fix most bit errors at the physical layer and link-layer ACKs to retransmit the rest. Your ECC server RAM uses SECDED Hamming codes, and a scratched DVD still plays thanks to Reed-Solomon.

## Advantages / Disadvantages

| Approach | Advantages | Disadvantages |
|---|---|---|
| Detection + ARQ | Low redundancy, simple, exact delivery | Retransmission delay; needs a return channel; poor on high-latency links |
| FEC | No retransmission delay, works one-way/broadcast | More redundancy overhead even when no errors; limited correction capacity |
| Hybrid ARQ (HARQ, LTE/5G) | Combines both, high efficiency | Complex |

## Key points to remember

- Errors: single-bit vs burst (burst more common).
- Parity detects odd-numbered errors; 2D parity can correct single-bit errors.
- Internet checksum = 16-bit one's complement sum (IP header, TCP, UDP, ICMP).
- CRC = modulo-2 division by generator; append r zeros, remainder is the CRC; receiver remainder 0 = OK. Ethernet uses CRC-32.
- Detect s errors: d_min ≥ s + 1. Correct t errors: d_min ≥ 2t + 1.
- Hamming: 2^r ≥ m + r + 1; parity at powers of 2; syndrome gives error position.
- FEC: Reed-Solomon, LDPC, Turbo, Polar; used when retransmission is expensive.
- ARQ: Stop-and-Wait (window 1), GBN (sender 2^m − 1, resend all after loss), SR (2^(m−1) both, resend only lost).
- Error control = correctness; flow control = pacing; sliding-window ARQ does both.
- References: [RFC 1071 (Internet checksum)](https://www.rfc-editor.org/rfc/rfc1071), [Wikipedia – Cyclic redundancy check](https://en.wikipedia.org/wiki/Cyclic_redundancy_check), [Wikipedia – Hamming code](https://en.wikipedia.org/wiki/Hamming_code).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
