# Medium Access Control (MAC) Protocols — Interview Questions & Answers

## Basic

### Q1. What is the MAC sublayer and why is it needed?
The lower part of the data link layer (below LLC) that controls access to a shared broadcast medium. Without it, simultaneous transmissions on a bus, hub or radio channel would collide. It decides who transmits and when, and also handles MAC addressing and framing for that medium.

### Q2. Name the three categories of multiple-access protocols.
Random access (ALOHA, CSMA, CSMA/CD, CSMA/CA): stations contend and recover from collisions. Controlled access (reservation, polling, token passing): stations take turns, no collisions. Channelization (FDMA, TDMA, CDMA): the channel is divided by frequency, time or code.

### Q3. Pure ALOHA vs slotted ALOHA?
Pure ALOHA sends any time: vulnerable time 2Tfr, S = G·e^(−2G), max 18.4% at G = 0.5. Slotted ALOHA sends only at slot boundaries: vulnerable time Tfr, S = G·e^(−G), max 36.8% at G = 1. Slotting needs time synchronization.

### Q4. Explain 1-persistent, non-persistent and p-persistent CSMA.
1-persistent: if busy, keep sensing and send immediately when idle (low delay, many collisions when several are waiting). Non-persistent: if busy, wait a random time and sense again (fewer collisions, more idle time). p-persistent: when idle, send with probability p, otherwise defer one slot and repeat (balance, for slotted channels).

### Q5. Why does Wi-Fi use CSMA/CA instead of CSMA/CD?
A radio cannot listen while transmitting (its own signal is much stronger than any incoming one), and because of the hidden terminal problem a collision at the receiver may be undetectable at the sender. So 802.11 avoids collisions using IFS waits, random backoff, optional RTS/CTS and per-frame ACKs.

## Intermediate

### Q6. Why does CSMA/CD need a minimum frame size? Derive it.
The sender must still be transmitting when the collision signal returns from the far end, or it will think the frame succeeded. Worst case the collision is detected 2Tp after the start, so Tt ≥ 2Tp, giving Lmin = 2·Tp·R. For 10 Mbps Ethernet, the 51.2 µs round-trip budget gives 512 bits = 64 bytes.

### Q7. Explain binary exponential backoff.
After the nth collision, a station picks K uniformly from {0, 1, ..., 2^min(n,10) − 1} and waits K slot times (512 bit times; 51.2 µs at 10 Mbps). The range doubles each collision up to 1024 values, adapting to load. After 16 failed attempts the frame is dropped. Example: after the 2nd collision K ∈ {0,1,2,3}.

### Q8. What are SIFS, PIFS and DIFS?
Interframe spaces giving priorities in 802.11. SIFS (shortest) precedes ACK, CTS and fragment bursts so a frame exchange cannot be interrupted. PIFS = SIFS + 1 slot for the point coordinator. DIFS = SIFS + 2 slots before normal contention. For 802.11a/g: 16, 25 and 34 µs.

### Q9. What are the hidden and exposed terminal problems?
Hidden: A and C cannot hear each other but both reach B, so both sense idle and collide at B. RTS/CTS fixes it because C hears B's CTS and sets its NAV. Exposed: C hears B transmitting to A and defers, even though its transmission to D would not interfere, wasting capacity. RTS/CTS only partially helps.

### Q10. Compare polling and token passing.
Polling: a primary asks each secondary in turn; simple and deterministic, but polling overhead, latency, and the primary is a single point of failure (Bluetooth, HDLC NRM). Token passing: a token circulates and only the holder sends; decentralised, fair, bounded delay, but needs token loss/duplicate recovery and ring maintenance (Token Ring, FDDI).

## Advanced

### Q11. A 100 kbps shared channel carries 500-bit frames. What is the maximum throughput in frames per second for pure and slotted ALOHA?
Tfr = 500 / 100,000 = 5 ms, so the channel can carry 200 frames/s. Pure ALOHA max = 0.184 × 200 = 36.8 frames/s (18.4 kbps), achieved at G = 0.5, i.e. 100 frames/s offered. Slotted ALOHA max = 0.368 × 200 = 73.6 frames/s (36.8 kbps), at G = 1, i.e. 200 frames/s offered.

### Q12. A 1 Gbps CSMA/CD network is 200 m long, signal speed 2×10^8 m/s. What is the minimum frame size? If the minimum frame were 64 B, what would be the maximum length?
Tp = 200 / 2×10^8 = 1 µs. Lmin = 2 × 1×10^−6 × 10^9 = 2000 bits = 250 bytes. With 64 B = 512 bits: Tt = 0.512 µs, so Tp ≤ 0.256 µs and length ≤ 0.256×10^−6 × 2×10^8 = 51.2 m. That is why half-duplex Gigabit Ethernet used carrier extension to a 512-byte slot.

### Q13. Four CDMA stations use Walsh codes c1 = [+1 +1 +1 +1], c2 = [+1 −1 +1 −1], c3 = [+1 +1 −1 −1], c4 = [+1 −1 −1 +1]. The channel carries [0 0 +2 −2]. What did each station send?
Inner product / 4. Station 1: (0 + 0 + 2 − 2)/4 = 0 → silent. Station 2: (0 − 0 + 2 + 2)/4 = 1 → bit 1. Station 3: (0 + 0 − 2 + 2)/4 = 0 → silent. Station 4: (0 − 0 − 2 − 2)/4 = −1 → bit 0. Check: c2 − c4 = [0, 0, +2, −2]. Correct.

### Q14. Users in an office complain Wi-Fi is slow though signal strength is excellent, and captures show many retransmissions. What do you check?
High retries with good RSSI suggests contention or hidden nodes. Check channel utilization and co-channel interference (many APs on the same channel), clients far apart that cannot hear each other (enable or lower the RTS threshold), legacy 802.11b clients forcing protection and slow rates, and microwave/Bluetooth interference in 2.4 GHz. Fixes: move to 5/6 GHz, non-overlapping channels (1, 6, 11), reduce AP power/cell size, enable RTS/CTS.

### Q15. A switch port shows "late collisions" and CRC errors. What is the likely cause?
A late collision is one detected after the first 64 bytes (512 bit times) were sent, which should be impossible on a correctly built CSMA/CD segment. Common causes: duplex mismatch (one side full-duplex, the other half-duplex, often from autonegotiation being disabled on one end), cables beyond 100 m, or too many hubs/repeaters. Fix by setting both ends to autonegotiate (or both hard-coded identically) and checking cabling.
