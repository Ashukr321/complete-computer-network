# Physical Layer Overview

> Physical Layer · Topic 1

## Definition

The **Physical layer (Layer 1)** is the lowest layer of the OSI model. It moves a **raw stream of bits** from one node to the next over a physical medium (copper, fiber, air). It defines the **electrical, optical, mechanical and timing** characteristics of the interface: voltage or light levels that mean 0 and 1, bit duration, connector pin-outs, cable types, data rate, and how transmission is started and stopped. It has no notion of frames, addresses or errors in the data — that belongs to the Data Link layer above.

Related: [OSI model](../../02-reference-models/02-osi-model/notes.md) · [Transmission media](../02-transmission-media/notes.md) · [Line coding and modulation](../03-line-coding-and-modulation/notes.md) · [Multiplexing](../04-multiplexing/notes.md)

## How it works

1. The Data Link layer hands a frame to the NIC as a sequence of bits.
2. The physical layer **encodes** each bit (or group of bits) into a **signal element**: a voltage level/transition (line coding), a light pulse, or a change in amplitude/frequency/phase of a carrier (modulation).
3. The signal is put on the **medium** at an agreed **data rate**; sender and receiver clocks must stay **synchronized** so the receiver samples each bit at the right instant.
4. While travelling, the signal suffers **impairments**: attenuation, distortion and noise. Repeaters/amplifiers may regenerate or boost it.
5. The receiver **samples and decodes** the signal back into bits and passes the bit stream up to the Data Link layer, which rebuilds frames and checks the CRC.

## Key concepts / types

### Functions of the physical layer

| Function | What it defines | Example |
|---|---|---|
| **Bit representation** | How 0 and 1 are turned into signals (encoding) | Manchester in 10BASE-T, PAM-5 in 1000BASE-T, light on/off in fiber |
| **Data rate** | Bits per second; bit duration = 1 / rate | 1 Gbps → each bit lasts 1 ns |
| **Bit synchronization** | Sender and receiver clocks agree on bit boundaries | Preamble in Ethernet, self-clocking codes |
| **Line configuration** | **Point-to-point** (dedicated link between two devices) or **multipoint** (several devices share one link) | Serial link vs old coax bus Ethernet |
| **Physical topology** | How devices are physically wired | Bus, star, ring, mesh, hybrid |
| **Transmission mode** | Direction of flow | Simplex, half-duplex, full-duplex |
| **Medium and interface** | Cable type, connector, pin-out, max length | Cat6 UTP + RJ-45, 100 m |

See [Network topology](../../01-network-fundamentals/03-network-topology/notes.md) and [Data propagation and types](../../01-network-fundamentals/08-data-propagation-and-types/notes.md).

### Transmission modes

| Mode | Direction | Capacity use | Example |
|---|---|---|---|
| **Simplex** | One way only | Full capacity one direction | Keyboard to PC, TV broadcast |
| **Half-duplex** | Both ways, one at a time | Full capacity, but shared in time | Walkie-talkie, hub-based Ethernet, classic Wi-Fi |
| **Full-duplex** | Both ways at once | Separate paths or channels per direction | Telephone call, switched Ethernet (separate pairs/lanes) |

### Signals

| Term | Meaning | Formula / note |
|---|---|---|
| **Analog signal** | Continuous, infinitely many values | Voice on old phone line, radio carrier |
| **Digital signal** | Limited number of discrete levels | Voltage levels on Ethernet copper |
| **Periodic signal** | Repeats a pattern every period T | Sine wave carrier |
| **Aperiodic signal** | No repeating pattern | Real data streams |
| **Amplitude (A)** | Peak strength (volts, watts) | |
| **Frequency (f)** | Cycles per second (Hz) | f = 1 / T |
| **Phase (φ)** | Position of the wave relative to time 0 (degrees/radians) | 360° = one full period |
| **Wavelength (λ)** | Distance covered in one period | λ = propagation speed / f |
| **Bandwidth (B)** | Range of frequencies a signal contains or a channel passes | B = fhigh − flow |

Worked example: a 60 Hz power signal has T = 1/60 = 16.67 ms. A signal containing components from 1,000 Hz to 5,000 Hz has bandwidth B = 5,000 − 1,000 = **4,000 Hz**. A 2.4 GHz wave in free space: λ = 3×10^8 / 2.4×10^9 = **0.125 m (12.5 cm)**.

A digital signal is a composite of infinitely many harmonics, so a real (band-limited) channel can only carry an approximation of it. Bandwidth in **Hz** (analog channel width) is different from "bandwidth" in **bps** (data rate) — see [Bandwidth vs throughput](../../01-network-fundamentals/09-bandwidth-vs-throughput/notes.md).

### Transmission impairments

| Impairment | Cause | Effect | Mitigation |
|---|---|---|---|
| **Attenuation** | Energy lost to medium resistance, radiation | Signal gets weaker with distance | Amplifiers (analog), repeaters (digital), shorter runs |
| **Distortion** | Different frequency components travel at different speeds (delay distortion / dispersion) | Pulse shape spreads, inter-symbol interference | Equalization, single-mode fiber, lower symbol rate |
| **Noise** | Thermal, induced (motors), crosstalk (adjacent pairs), impulse (lightning, switching) | Random corruption of bits | Twisting, shielding, fiber, FEC, higher SNR |

**Decibel (dB)** measures relative strength: dB = 10 log10(P2 / P1) (power) or 20 log10(V2 / V1) (voltage). Losses are negative, gains positive, and dB values along a path simply **add**.

Worked example 1: a signal enters a cable at 10 mW and leaves at 5 mW.
dB = 10 log10(5 / 10) = 10 × (−0.301) = **−3.01 dB** (half the power is lost).

Worked example 2: a signal passes cable (−3 dB), an amplifier (+7 dB), then more cable (−3 dB). Net = −3 + 7 − 3 = **+1 dB**. If input is 2 mW, output = 2 × 10^(1/10) = 2 × 1.259 = **2.52 mW**.

Worked example 3: **dBm** is power relative to 1 mW. 1 mW = 0 dBm, 100 mW = 10 log10(100) = **20 dBm**, a Wi-Fi signal of −70 dBm = 10^(−7) mW = 100 pW.

**SNR (signal-to-noise ratio)** = average signal power / average noise power. SNR_dB = 10 log10(SNR).
Example: signal 10 mW, noise 1 µW → SNR = 0.01 / 0.000001 = 10,000 → SNR_dB = 10 × 4 = **40 dB**.

### Data-rate limits

**Nyquist bit rate (noiseless channel):**

```text
BitRate = 2 × B × log2(L)        B = bandwidth in Hz, L = number of signal levels
```

- Example 1: B = 3,000 Hz, L = 2 → 2 × 3000 × 1 = **6,000 bps**.
- Example 2: same channel, L = 4 → 2 × 3000 × 2 = **12,000 bps**.
- Example 3: need 265 kbps over a 20 kHz noiseless channel: 265,000 = 2 × 20,000 × log2 L → log2 L = 6.625 → L = 2^6.625 ≈ 98.7. L must be a power of 2, so use **128 levels** (7 bits, gives 280 kbps) or 64 levels (6 bits, gives 240 kbps, below target).

More levels raise the rate in theory, but levels closer together are harder to distinguish in noise — Shannon gives the real ceiling.

**Shannon capacity (noisy channel):**

```text
C = B × log2(1 + SNR)            SNR as a plain ratio, NOT in dB
```

- Example 1: telephone line, B = 3,000 Hz, SNR = 3,162 (≈ 35 dB): C = 3000 × log2(3163) = 3000 × 11.63 ≈ **34.9 kbps**. This is why analog modems topped out near 33.6 kbps (56k modems used a digital trunk on one side).
- Example 2: SNR = 0 (signal buried in noise): C = B × log2(1) = **0**.
- Example 3 (combined): B = 1 MHz, SNR = 63. Shannon: C = 10^6 × log2(64) = **6 Mbps** (upper limit). Choose a practical rate of 4 Mbps. Nyquist to find levels: 4×10^6 = 2 × 10^6 × log2 L → log2 L = 2 → **L = 4 levels**.
- Converting dB: SNR_dB = 30 dB → SNR = 10^3 = 1000; with B = 2 MHz, C = 2×10^6 × log2(1001) ≈ 2×10^6 × 9.97 ≈ **19.9 Mbps**.

Rule: Shannon gives the upper limit; Nyquist tells you how many levels you need to reach a chosen rate.

### Baud rate vs bit rate

| | Bit rate (N) | Baud / signal rate (S) |
|---|---|---|
| Unit | bits per second (bps) | signal elements (symbols) per second (baud) |
| Relationship | N = S × r | r = log2 L = bits carried per signal element |
| What limits it | Shannon capacity | Channel bandwidth (S ≤ 2B for Nyquist) |

Examples: 16-QAM carries r = 4 bits per symbol; at 1,000 baud → N = **4,000 bps**. Manchester encoding has r = 1/2 (two signal elements per bit), so 10 Mbps Ethernet needs **20 Mbaud** in the worst case. A 100 Mbps link using 4B/5B runs at 125 Mbaud before MLT-3.

### Physical-layer devices

| Device | Function | Collision domains | Broadcast domains |
|---|---|---|---|
| **Repeater** | Regenerates (not just amplifies) a digital signal to extend distance; 2 ports | Does not split (1 for both sides) | 1 |
| **Hub** | Multiport repeater: bit received on one port is repeated out all others; half-duplex | **1 for all ports** | 1 |
| **Modem** | Modulator/demodulator: converts digital bits to analog carrier and back (DSL, cable, dial-up) | — (point-to-point) | — |
| **Transceiver** | Transmitter + receiver that attaches a device to a medium (SFP/SFP+ module, PHY chip on a NIC) | — | — |
| **Media converter** | Converts between media types, e.g. copper 1000BASE-T to fiber 1000BASE-SX | Does not split | 1 |

Layer 1 devices understand only bits, so they **cannot** filter traffic: every station on a hub hears every frame and only one can transmit at a time (CSMA/CD). A switch (Layer 2) gives each port its own collision domain; a router (Layer 3) also separates broadcast domains. Example: 3 hubs of 8 PCs each connected to one switch port each → **3 collision domains, 1 broadcast domain**. See [Switch vs bridge](../../04-data-link-layer/03-switch-vs-bridge/notes.md) and [NIC](../../04-data-link-layer/02-nic/notes.md).

Amplifier vs repeater: an amplifier boosts signal **and noise**; a repeater decodes the bits and transmits a **clean new copy**, so noise does not accumulate.

## Real-world example

Your laptop connects to a wall jack with a Cat6 cable. The NIC's PHY uses 4D-PAM5 encoding over all four pairs at 125 Mbaud per pair (2 data bits per symbol × 4 pairs × 125 Mbaud = 1 Gbps), full-duplex using echo cancellation. Auto-negotiation pulses agree on speed and duplex. In the wiring closet, a media converter or SFP transceiver puts the traffic on multi-mode fiber to the core. If the cable is kinked or longer than 100 m, attenuation and crosstalk rise, SNR falls, and the link drops to 100 Mbps or shows CRC errors — a Layer 1 problem visible at Layer 2.

## Advantages / Disadvantages

| Choice | Advantages | Disadvantages |
|---|---|---|
| Digital signalling | Regeneration removes noise, easy to integrate with computers | Needs wide bandwidth, synchronization |
| Analog signalling (modulation) | Fits band-pass channels (radio, phone line) | Noise accumulates through amplifiers |
| Hub/repeater (Layer 1) | Cheap, simple, no configuration | One collision domain, half-duplex, no security, obsolete |

## Key points to remember

- Layer 1 moves raw bits: encoding, data rate, synchronization, line configuration, topology, transmission mode, media and connectors.
- f = 1/T, λ = v/f, bandwidth (Hz) = fhigh − flow.
- dB = 10 log10(P2/P1); dB values add along a path; −3 dB = half power; 0 dBm = 1 mW.
- Impairments: attenuation, distortion, noise. SNR_dB = 10 log10(SNR).
- Nyquist (noiseless): 2B log2 L. Shannon (noisy): B log2(1 + SNR), SNR as a ratio.
- N = S × log2 L; baud = symbols per second, bps = bits per second.
- Repeater/hub: 1 collision domain and 1 broadcast domain; switch splits collision domains; router splits broadcast domains.
- References: [Wikipedia – Physical layer](https://en.wikipedia.org/wiki/Physical_layer), [Wikipedia – Shannon–Hartley theorem](https://en.wikipedia.org/wiki/Shannon%E2%80%93Hartley_theorem), [Wikipedia – Nyquist rate](https://en.wikipedia.org/wiki/Nyquist_rate).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
