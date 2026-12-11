# Medium Access Control (MAC) Protocols

> Data Link Layer (OSI Layer 2) · Topic 10

Related: [Data Link Layer Protocols](../04-data-link-layer-protocols/notes.md) · [MAC Address](../01-mac-address/notes.md) · [Ethernet](../11-ethernet/notes.md)

## Definition

When many nodes share one **broadcast medium** (a bus cable, a hub, a radio channel), simultaneous transmissions collide and are destroyed. The **Medium Access Control (MAC) sublayer** is the lower half of the data link layer (below LLC, IEEE 802.2) that decides **who may transmit, and when**. A MAC (multiple access) protocol aims for: full rate R when only one node is active, fair share R/M when M nodes are active, decentralised operation, and simplicity.

## How it works

1. A node has a frame to send and consults the MAC protocol's rule.
2. **Random access**: it transmits (possibly after sensing the medium); if a collision happens, it waits a random time and retries.
3. **Controlled access**: it transmits only when it holds a reservation, is polled by a primary, or holds the token.
4. **Channelization**: it transmits any time, but only in its own frequency band (FDMA), time slot (TDMA) or code (CDMA).
5. Successful frames are acknowledged (explicitly in Wi-Fi, implicitly by absence of collision in classic Ethernet).

## Key concepts / types

### Classification

| Family | Protocols | Idea |
|---|---|---|
| **Random access (contention)** | Pure ALOHA, Slotted ALOHA, CSMA, CSMA/CD, CSMA/CA | No coordination, collisions resolved by random backoff |
| **Controlled access** | Reservation, Polling, Token passing | Stations take turns, no collisions |
| **Channelization** | FDMA, TDMA, CDMA | Divide the channel by frequency, time or code |

Notation: Tfr = frame transmission time, G = average number of frames generated (new + retransmitted) per Tfr, S = throughput (successful frames per Tfr).

### 1. Pure ALOHA

- Transmit whenever a frame is ready; wait for ACK; on timeout back off a random time K × Tfr (or K × Tp) and retry; give up after Kmax attempts.
- **Vulnerable time = 2 × Tfr** (a frame collides with anyone starting up to Tfr before or after it).
- **S = G · e^(−2G)**, maximum at G = 0.5: **S = 1/(2e) ≈ 0.184 (18.4%)**.

### 2. Slotted ALOHA

- Time divided into slots of Tfr; transmit only at slot start.
- **Vulnerable time = Tfr**.
- **S = G · e^(−G)**, maximum at G = 1: **S = 1/e ≈ 0.368 (36.8%)**.

**Worked example:** 200-bit frames on a 200 kbps channel → Tfr = 1 ms.

| Frames/s offered | G | Pure ALOHA S | Pure frames/s | Slotted ALOHA S | Slotted frames/s |
|---|---|---|---|---|---|
| 1000 | 1 | 1·e^−2 = 0.135 | 135 | 1·e^−1 = 0.368 | 368 |
| 500 | 0.5 | 0.5·e^−1 = 0.184 | 92 | 0.5·e^−0.5 = 0.303 | 152 |
| 250 | 0.25 | 0.25·e^−0.5 = 0.152 | 38 | 0.25·e^−0.25 = 0.195 | 49 |

Vulnerable time for pure ALOHA here = 2 ms; slotted = 1 ms.

### 3. CSMA (Carrier Sense Multiple Access)

"Listen before talk". Collisions still happen because of **propagation delay**: a station may sense idle while another's signal has not yet arrived. **Vulnerable time = Tp** (propagation time end to end).

| Persistence | Channel busy | Channel idle | Trade-off |
|---|---|---|---|
| **1-persistent** | Keep sensing continuously | Send immediately (probability 1) | Low delay, high collisions when several wait (classic Ethernet) |
| **Non-persistent** | Wait a random time, then sense again | Send immediately | Fewer collisions, wasted idle time, higher delay |
| **p-persistent** (slotted) | Wait until idle | Send with probability p; with 1 − p wait a slot and repeat | Balances both; used in slotted channels |

### 4. CSMA/CD (Collision Detection) — classic Ethernet

1. Sense; if busy, wait (1-persistent).
2. Transmit while monitoring the medium.
3. If a collision is detected: stop, send a **48-bit jam signal**, increment attempt count n.
4. **Binary exponential backoff (BEB):** choose K randomly from {0, 1, ..., 2^min(n,10) − 1}, wait K × slot time (512 bit times = 51.2 µs at 10 Mbps). Abort after **16** attempts.

**Minimum frame size condition:** a sender must still be transmitting when news of a collision returns, so **Tt ≥ 2 × Tp**, i.e. **Lmin = 2 × Tp × R**.

**Worked example 1:** R = 10 Mbps, cable length 2 km, s = 2×10^8 m/s.
Tp = 2000 / 2×10^8 = 10 µs → Lmin = 2 × 10×10^−6 × 10^7 = **200 bits = 25 bytes**.

**Worked example 2 (standard Ethernet):** 10 Mbps Ethernet allows a worst-case round trip (with repeaters) of 51.2 µs → Lmin = 51.2×10^−6 × 10^7 = **512 bits = 64 bytes**. At 100 Mbps with the same 64 B frame the slot shrinks to 5.12 µs, so the collision domain diameter shrinks about 10x (≈ 200 m).

**Worked example 3 (max length):** R = 1 Gbps, Lmin = 512 bits → Tt = 0.512 µs → Tp ≤ 0.256 µs → d ≤ 0.256×10^−6 × 2×10^8 = **51.2 m**. That is why Gigabit half-duplex used carrier extension (512-byte slot).

**Efficiency (approximation):** η ≈ 1 / (1 + 6.44a), a = Tp/Tt. Example: a = 0.1 → η = 1/1.644 ≈ **60.8%**.

**BEB example:** after the 3rd collision, K ∈ {0..7}; worst wait = 7 × 51.2 = 358.4 µs at 10 Mbps.

### 5. CSMA/CA (Collision Avoidance) — Wi-Fi (802.11 DCF)

Radios cannot detect collisions while transmitting (own signal drowns others) and cannot hear all stations, so 802.11 **avoids** collisions:

1. Sense the channel; when idle for **DIFS**, start a random **backoff counter** (slots chosen from the contention window CW).
2. Decrement the counter only while the channel is idle; freeze when busy.
3. At zero, transmit the frame (optionally preceded by **RTS/CTS**).
4. Receiver waits **SIFS** and sends an **ACK**. No ACK → double CW (binary exponential) and retry.
5. Other stations set their **NAV** (Network Allocation Vector) from the duration field and stay silent (virtual carrier sense).

| Interframe space | Use | 802.11b (DSSS) | 802.11a/g OFDM |
|---|---|---|---|
| **SIFS** (shortest) | ACK, CTS, next fragment | 10 µs | 16 µs |
| **PIFS** = SIFS + 1 slot | PCF point coordinator | 30 µs | 25 µs |
| **DIFS** = SIFS + 2 slots | Normal data contention | 50 µs | 34 µs |
| Slot time | Backoff unit | 20 µs | 9 µs |

Shorter IFS = higher priority, so ACKs always win the medium.

**Hidden and exposed terminals:**

| Problem | Scenario | Effect | Fix |
|---|---|---|---|
| **Hidden terminal** | A and C both reach B but not each other | Both sense idle, both send to B, collision at B | **RTS/CTS**: B's CTS is heard by C, which defers |
| **Exposed terminal** | B sends to A; C wants to send to D (away from B) but hears B | C defers unnecessarily, lost capacity | RTS/CTS partly helps (C hears RTS but not CTS); not fully solved in 802.11 |

### 6. Controlled access

| Method | How it works | Pros / Cons |
|---|---|---|
| **Reservation** | Time divided into intervals; a reservation frame with one mini-slot per station precedes data frames; stations reserve, then send in order | No collisions; reservation overhead |
| **Polling** | Primary sends **poll** to each secondary ("anything to send?"), and **select** to send to it; secondary answers with data or NAK | Simple, deterministic; polling delay, primary is a single point of failure (Bluetooth, HDLC NRM) |
| **Token passing** | A special frame (token) circulates in a logical ring; only the holder transmits, for at most the token holding time | Fair, bounded delay; token loss/duplication handling needed (Token Ring 802.5, FDDI, Token Bus 802.4) |

### 7. Channelization

| Method | Divides by | Example | Notes |
|---|---|---|---|
| **FDMA** | Frequency bands (with guard bands) | AM/FM radio, 1G AMPS | Simple; unused band is wasted |
| **TDMA** | Time slots (with guard times, needs sync) | GSM (8 slots per carrier) | Wasted slots when idle |
| **CDMA** | Orthogonal codes; everyone uses the whole band all the time | 3G CDMA2000, WCDMA, GPS | Needs power control; capacity limited by interference |

**CDMA with Walsh codes (4 stations):**

```text
c1 = [+1 +1 +1 +1]   c2 = [+1 -1 +1 -1]   c3 = [+1 +1 -1 -1]   c4 = [+1 -1 -1 +1]
Data: bit 0 -> -1, bit 1 -> +1, silent -> 0
Station 1 sends 0, station 2 sends 0, station 3 silent, station 4 sends 1

Channel = -1*c1 + -1*c2 + 0*c3 + +1*c4
        = [-1 -1 -1 -1] + [-1 +1 -1 +1] + [0 0 0 0] + [+1 -1 -1 +1]
        = [-1 -1 -3 +1]

Decode station 2: (-1)(+1) + (-1)(-1) + (-3)(+1) + (+1)(-1) = -4, /4 = -1 -> bit 0
Decode station 3: (-1)(+1) + (-1)(+1) + (-3)(-1) + (+1)(-1) =  0      -> silent
Decode station 4: (-1)(+1) + (-1)(-1) + (-3)(-1) + (+1)(+1) = +4, /4 = +1 -> bit 1
```

Codes are orthogonal (inner product of different codes = 0, of a code with itself = N), so each receiver extracts only its own signal.

### Comparison table

| Protocol | Collisions | Max efficiency | Delay at low load | Used in |
|---|---|---|---|---|
| Pure ALOHA | Yes, vulnerable 2Tfr | 18.4% | Very low | Early satellite/radio, RFID |
| Slotted ALOHA | Yes, vulnerable Tfr | 36.8% | Low (wait for slot) | GSM RACH, RFID |
| CSMA | Yes, vulnerable Tp | Higher, depends on a | Low | Basis of CSMA/CD and CA |
| CSMA/CD | Detected, aborted early | High when a is small | Low | Half-duplex Ethernet |
| CSMA/CA | Mostly avoided | Moderate (IFS, backoff, ACK overhead) | Moderate | Wi-Fi |
| Polling / token | None | High under heavy load | Higher (wait for poll/token) | Bluetooth, Token Ring, FDDI |
| FDMA/TDMA/CDMA | None | Fixed share 1/N each | Fixed | Cellular, satellite |

## Real-world example

Your laptop on Wi-Fi uses CSMA/CA: it waits DIFS, counts down a random backoff, transmits, and gets an ACK after SIFS. In a crowded apartment block with many networks on channel 6, backoffs and retries explode and throughput drops, even with good signal. Your phone's LTE/5G link instead uses scheduled access (OFDMA) controlled by the base station, avoiding contention entirely. Old coax Ethernet (10BASE5) used CSMA/CD.

## Advantages / Disadvantages

| Family | Advantages | Disadvantages |
|---|---|---|
| Random access | Simple, decentralised, full rate for a lone sender | Collisions, unbounded delay under load |
| Controlled access | No collisions, bounded delay, fair | Overhead of polling/token, single points of failure |
| Channelization | No collisions, guaranteed share | Wasted capacity when users are idle |

## Key points to remember

- Pure ALOHA: S = G·e^(−2G), max 18.4% at G = 0.5, vulnerable 2Tfr.
- Slotted ALOHA: S = G·e^(−G), max 36.8% at G = 1, vulnerable Tfr.
- CSMA vulnerable time = Tp; persistence: 1, non, p.
- CSMA/CD: Tt ≥ 2Tp → Lmin = 2·Tp·R; 64 B minimum at 10 Mbps; BEB K ∈ [0, 2^min(n,10) − 1], 16 attempts max.
- CSMA/CA: DIFS, backoff, SIFS + ACK, NAV, RTS/CTS for hidden terminals.
- Controlled: reservation, polling, token passing (no collisions).
- Channelization: FDMA, TDMA, CDMA (orthogonal Walsh codes).

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
