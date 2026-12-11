# Multiplexing

> Physical Layer · Topic 4

## Definition

**Multiplexing** is the technique of sending multiple signals (channels) simultaneously over a **single shared link**. A **multiplexer (MUX)** combines n input lines into one output link; a **demultiplexer (DEMUX)** at the far end separates them back into n output lines. It exists because a single high-capacity link (fiber, coax, a radio band) is far cheaper and more efficient than running a separate link for each conversation. The main forms are **FDM** (divide frequency), **TDM** (divide time), **WDM** (divide wavelength of light) and **CDM** (divide by code).

Related: [Physical layer overview](../01-physical-layer-overview/notes.md) · [Transmission media](../02-transmission-media/notes.md) · [Line coding and modulation](../03-line-coding-and-modulation/notes.md) · [Bandwidth vs throughput](../../01-network-fundamentals/09-bandwidth-vs-throughput/notes.md)

## How it works

1. Several sources produce signals at lower rates or narrower bandwidths than the link can carry.
2. The MUX gives each source a **share of a resource**: its own frequency band (FDM), time slot (TDM), wavelength (WDM) or code (CDM).
3. The combined signal travels over one link.
4. The DEMUX uses the same rule to **separate** the signals: band-pass filters (FDM), slot timing and framing bits (TDM), optical prisms/filters (WDM), or correlation with each code (CDM).
5. Each signal is delivered to its destination as if it had a dedicated link.

## Key concepts / types

### FDM (Frequency-Division Multiplexing)

- Analog technique: each source **modulates a different carrier frequency**; the modulated signals are added and sent together.
- Channels are separated by unused strips of spectrum called **guard bands** to prevent overlap (adjacent-channel interference).
- DEMUX: band-pass filters pick out each channel, then each is demodulated.

```text
Total bandwidth = (n × channel bandwidth) + ((n − 1) × guard band)
```

Worked example 1: 5 channels of 100 kHz each with 10 kHz guard bands between them.
Total = 5 × 100 + 4 × 10 = 500 + 40 = **540 kHz**.

Worked example 2: 3 voice channels of 4 kHz each, link from 20 to 32 kHz, no guard bands: channel 1 = 20–24 kHz, channel 2 = 24–28 kHz, channel 3 = 28–32 kHz (total **12 kHz**). In practice each 4 kHz voice slot already includes guard space around the 300–3,400 Hz speech band.

Worked example 3 (analog telephone hierarchy): 12 voice channels × 4 kHz = 48 kHz **group**; 5 groups = 240 kHz **supergroup** (60 voices); 10 supergroups = 600 voices **master group** (2.52 MHz with guard bands).

Examples: AM and FM radio stations, broadcast and cable TV channels (6 MHz in North America, 7/8 MHz elsewhere), first-generation (1G) cellular, ADSL (voice, upstream and downstream bands on the same copper pair). **OFDM** (Wi-Fi, 4G/5G, DSL) is a modern variant with **orthogonal** overlapping subcarriers that need no guard bands between them.

### TDM (Time-Division Multiplexing)

Digital technique: the link's **time** is divided into slots; each input gets slots in turn. The link must run faster than the sum of the inputs.

#### Synchronous TDM

- Each input gets a **fixed slot in every frame**, whether or not it has data (empty slots are wasted).
- A **frame** = one complete cycle of slots (one per input) plus framing bits for synchronization.
- With n inputs each at rate R and 1 unit per slot:

```text
Frame duration         = duration of one input unit  (k bits / R)
Slot duration          = frame duration / n     (ignoring framing bits)
Frame rate             = R / k  frames per second
Link (output) rate     = frame rate × bits per frame   ≈ n × R (+ framing overhead)
```

Worked example 1 (no framing bits): 3 inputs, each 1 kbps, 1 bit per slot.
- Input bit duration = 1 / 1,000 = **1 ms** = frame duration.
- Link rate = 3 × 1 kbps = **3 kbps**; each output bit (slot) lasts 1/3 ms ≈ **333 µs**.
- Frame rate = **1,000 frames/s**.

Worked example 2 (with framing): 4 sources at 100 kbps each, 1 byte per slot, 1 framing bit per frame.
- Bits per frame = 4 × 8 + 1 = **33 bits**.
- Frame rate = 100,000 / 8 = **12,500 frames/s**; frame duration = 1 / 12,500 = **80 µs**.
- Link rate = 33 × 12,500 = **412,500 bps = 412.5 kbps** (vs 400 kbps of data → 3% overhead).
- Slot duration = 8 / 412,500 ≈ **19.4 µs**.

**Different input rates**: multilevel multiplexing (e.g. a 100 kbps input treated as two 50 kbps inputs), multiple-slot allocation (more slots per frame for faster inputs), or **pulse stuffing** (add dummy bits to make rates integer multiples).

#### Digital hierarchy (synchronous TDM in practice)

| Line | Structure | Rate |
|---|---|---|
| DS0 | One PCM voice channel: 8,000 samples/s × 8 bits | 64 kbps |
| **T1 / DS1** (North America, Japan) | 24 channels × 8 bits + 1 framing bit = 193 bits/frame × 8,000 frames/s | **1.544 Mbps** (24 × 64 = 1.536 Mbps + 8 kbps framing) |
| T3 / DS3 | 28 T1s + overhead | 44.736 Mbps |
| **E1** (Europe, India) | 32 slots × 8 bits × 8,000 = 256 bits/frame; slot 0 framing, slot 16 signalling, 30 voice | **2.048 Mbps** |
| E3 | 16 E1s + overhead | 34.368 Mbps |
| SONET OC-3 / SDH STM-1 | Optical TDM | 155.52 Mbps |

T1 check: 193 × 8,000 = 1,544,000 bps. E1 check: 32 × 64 kbps = 2,048 kbps.

#### Statistical TDM

- Slots are allocated **dynamically** only to inputs that have data, so there are fewer slots per frame than inputs.
- Each slot must carry an **address** (which input it belongs to), adding overhead; there is no fixed slot position.
- Output link rate can be **less** than the sum of input rates — it is sized for average, not peak, load, with buffering for bursts.
- Basis of packet switching: Ethernet, IP and frame relay links are effectively statistically multiplexed.

Worked comparison: 4 inputs at 64 kbps, average utilization 25%. Synchronous TDM needs a 256 kbps link (75% of slots empty on average). Statistical TDM could use a ~128 kbps link (2× average load of 64 kbps for headroom), at the cost of address overhead and queueing delay at peaks.

### WDM / DWDM (Wavelength-Division Multiplexing)

- Optical form of FDM for **fiber**: each signal uses a different **wavelength (colour)** of light. A prism/diffraction grating or thin-film filter combines and separates them.
- **CWDM**: coarse, 20 nm spacing, up to 18 channels from 1,271 to 1,611 nm; cheap, uncooled lasers, metro/enterprise.
- **DWDM**: dense, 100 GHz (~0.8 nm) or 50 GHz (~0.4 nm) spacing on the ITU grid in the C-band (~1,530–1,565 nm); 40–96+ channels; amplified by EDFAs (erbium-doped fiber amplifiers) without converting to electrical.
- Worked example: 80 DWDM channels × 100 Gbps = **8 Tbps** on a single fiber pair. Each wavelength itself is usually TDM (e.g. OTN/SONET) or Ethernet.
- Used in long-haul backbones, submarine cables, data-centre interconnect; simple bidirectional (BiDi) optics use 2 wavelengths on one fiber.

### CDM / CDMA (Code-Division Multiplexing)

- All stations transmit **at the same time on the same frequency band**; each is distinguished by a unique **chip sequence (code)**.
- Codes are **orthogonal**: the inner product of two different codes is 0, and of a code with itself is the number of chips.
- Data mapping: bit 0 → −1, bit 1 → +1, silent → 0. Each station multiplies its data by its code; the channel adds all signals; a receiver takes the inner product with the desired code and divides by the number of chips.

**Walsh codes** are built recursively: W1 = [+1]; W2N = [[WN, WN], [WN, −WN]].

```text
W4:  A = [+1 +1 +1 +1]
     B = [+1 −1 +1 −1]
     C = [+1 +1 −1 −1]
     D = [+1 −1 −1 +1]
```

Worked example: A sends 0 (−1), B sends 1 (+1), C is silent (0), D sends 1 (+1).

```text
A: −1 × [+1 +1 +1 +1] = [−1 −1 −1 −1]
B: +1 × [+1 −1 +1 −1] = [+1 −1 +1 −1]
C:  0 × code          = [ 0  0  0  0]
D: +1 × [+1 −1 −1 +1] = [+1 −1 −1 +1]
Channel sum           = [+1 −3 −1 −1]

Decode A: [+1 −3 −1 −1]·[+1 +1 +1 +1] = 1 − 3 − 1 − 1 = −4 → −4/4 = −1 → bit 0
Decode B: [+1 −3 −1 −1]·[+1 −1 +1 −1] = 1 + 3 − 1 + 1 = +4 → +1 → bit 1
Decode C: [+1 −3 −1 −1]·[+1 +1 −1 −1] = 1 − 3 + 1 + 1 =  0 →  0 → silent
Decode D: [+1 −3 −1 −1]·[+1 −1 −1 +1] = 1 + 3 + 1 − 1 = +4 → +1 → bit 1
```

Used in 3G (CDMA2000, WCDMA/UMTS), IS-95, and GPS (each satellite has its own code).

### Spread spectrum

Spread a narrowband signal over a much wider band to resist jamming, interference and eavesdropping, and to let many users share a band.

| | FHSS (Frequency Hopping) | DSSS (Direct Sequence) |
|---|---|---|
| Idea | Carrier hops among many frequencies in a pseudo-random pattern known to both ends | Each data bit is multiplied by a fast chip sequence (n chips per bit), spreading it over n times the bandwidth |
| Interference | Narrowband interference hits only some hops; retransmit those | Despreading at receiver spreads interference thin; processing gain |
| Example | **Bluetooth**: 79 × 1 MHz channels (40 × 2 MHz in BLE), 1,600 hops/s | **802.11b**: 11-chip Barker code, 1 Mbps → 11 Mchips/s; CDMA, GPS |
| Processing gain | — | Gp = chip rate / bit rate; Barker: 11 → 10 log10(11) ≈ **10.4 dB** |

### Comparison

| Technique | Resource divided | Signal type | Medium | Separation at DEMUX | Examples |
|---|---|---|---|---|---|
| **FDM** | Frequency bands + guard bands | Analog | Coax, radio, copper | Band-pass filters | Radio, cable TV, ADSL, 1G cellular |
| **Synchronous TDM** | Fixed time slots | Digital | Copper, fiber | Slot position + framing | T1/E1, SONET/SDH, 2G GSM (8 slots per carrier) |
| **Statistical TDM** | Dynamic time slots | Digital | Any | Address in each slot | Packet switching, Ethernet, IP |
| **WDM / DWDM** | Wavelengths of light | Optical | Fiber | Prism / optical filters | Backbone, submarine, metro |
| **CDM / CDMA** | Orthogonal codes | Digital (spread) | Radio | Correlation with code | 3G, GPS |
| OFDM / OFDMA | Orthogonal subcarriers (and slots) | Digital | Radio, copper | FFT | Wi-Fi 6/7, 4G LTE, 5G NR, DSL |

## Real-world example

- **Cable TV / cable internet**: FDM divides the coax spectrum into 6 MHz channels; some carry TV, some carry DOCSIS data (each channel QAM-modulated, then TDMA within upstream channels).
- **Telephone network**: each call is a 64 kbps DS0; 24 are TDM-multiplexed into a T1 (1.544 Mbps) or 30 into an E1 (2.048 Mbps); many of those go into SONET/SDH, carried on DWDM wavelengths across the backbone.
- **Cellular**: 1G used FDMA, 2G GSM used FDMA + TDMA (8 users per 200 kHz carrier), 3G used CDMA, 4G/5G use OFDMA.
- **Data centre interconnect**: DWDM puts dozens of 100/400G wavelengths on one fiber pair between sites.

## Advantages / Disadvantages

| Technique | Advantages | Disadvantages |
|---|---|---|
| FDM | Simple, continuous transmission, no sync needed | Guard bands waste spectrum; crosstalk; analog |
| Synchronous TDM | Simple, predictable latency, no addressing | Empty slots wasted when inputs idle; needs tight synchronization |
| Statistical TDM | Efficient for bursty data | Address overhead, variable delay, buffering |
| WDM | Massive capacity on existing fiber | Expensive lasers/filters for dense spacing |
| CDMA | Shared band, resistant to interference, soft handoff | Near-far problem needs power control; code length limits users |

## Key points to remember

- MUX combines many channels onto one link; DEMUX separates them.
- FDM total bandwidth = n × channel + (n − 1) × guard band; e.g. 5 × 100 kHz + 4 × 10 kHz = 540 kHz.
- Synchronous TDM: fixed slots, framing bits, link rate = frame rate × bits per frame; wasted empty slots.
- Statistical TDM: dynamic slots with addresses; link sized for average load.
- T1 = 24 × 64 kbps + 8 kbps framing = 1.544 Mbps (193 bits × 8,000). E1 = 32 × 64 kbps = 2.048 Mbps (30 voice).
- WDM = FDM for light; CWDM 20 nm spacing, DWDM 0.8/0.4 nm, EDFA amplification.
- CDMA: orthogonal Walsh codes; decode by inner product ÷ chips; 0 → −1, 1 → +1, silent → 0.
- FHSS (Bluetooth) hops frequencies; DSSS (802.11b, CDMA, GPS) spreads with chips.
- References: [Wikipedia – Multiplexing](https://en.wikipedia.org/wiki/Multiplexing), [Wikipedia – T-carrier](https://en.wikipedia.org/wiki/T-carrier), [Wikipedia – Wavelength-division multiplexing](https://en.wikipedia.org/wiki/Wavelength-division_multiplexing), [Wikipedia – Code-division multiple access](https://en.wikipedia.org/wiki/Code-division_multiple_access).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
