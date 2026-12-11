# Line Coding and Modulation

> Physical Layer · Topic 3

## Definition

**Line coding** converts a sequence of bits into a **digital signal** (voltage levels/transitions) for baseband transmission over a wire. **Modulation** varies a property of an analog **carrier** (amplitude, frequency or phase) to carry data over band-pass channels such as radio, phone lines or cable. Together with **PCM** (turning analog signals into bits), they cover the four conversions:

| Conversion | Technique | Example |
|---|---|---|
| Digital data → digital signal | Line coding, block coding, scrambling | Manchester (10BASE-T), 4B/5B + MLT-3 (100BASE-TX), 8B/10B |
| Analog data → digital signal | PCM, delta modulation | Digital telephony 64 kbps, audio CD |
| Digital data → analog signal | ASK, FSK, PSK, QAM | Wi-Fi, DSL, cable modems, 4G/5G |
| Analog data → analog signal | AM, FM, PM | AM/FM radio |

Related: [Physical layer overview](../01-physical-layer-overview/notes.md) · [Multiplexing](../04-multiplexing/notes.md) · [Ethernet](../../04-data-link-layer/11-ethernet/notes.md)

## How it works

1. **Choose a scheme** that matches the medium: baseband copper uses line coding; radio uses modulation.
2. **Block coding** (optional) maps groups of m bits to n-bit code words (n > m) to guarantee transitions and allow control symbols.
3. **Line coding** maps each bit or code word to signal levels/transitions. Some codes embed the clock (self-clocking).
4. **Scrambling** (optional) replaces long runs of zeros with special patterns without adding bandwidth.
5. **Modulation** (for band-pass channels) maps groups of bits (symbols) to points of amplitude/phase/frequency of a carrier.
6. The receiver reverses the steps: demodulate, decode levels/transitions back to bits, undo block coding/scrambling.

## Key concepts / types

### Characteristics of a good line code

| Property | Why it matters |
|---|---|
| **Signal rate vs data rate** | Fewer signal changes per bit → less bandwidth needed. S = c × N × (1/r), c = case factor, r = data elements per signal element |
| **No DC component** | Zero-average signal passes transformers and capacitive coupling; DC is lost on many links |
| **No baseline wandering** | The receiver uses a running average as the threshold; long runs of the same level drift it and cause errors |
| **Self-clocking** | Regular transitions let the receiver recover the sender's clock; without them long runs cause loss of sync |
| **Error detection** | Some codes (AMI) flag violations of their rules |
| **Noise immunity, low complexity** | Practical implementation |

### Line coding schemes

Conventions below: NRZ-L 0 = +V, 1 = −V; Manchester uses the **IEEE 802.3** convention (0 = high-to-low at mid-bit, 1 = low-to-high). Many textbooks (Forouzan, G. E. Thomas convention) use the opposite Manchester mapping — always state which one you mean.

| Scheme | Category | Rule | DC | Self-clocking | Bandwidth (signal rate) |
|---|---|---|---|---|---|
| **Unipolar NRZ** | Unipolar | 1 = +V, 0 = 0 V for whole bit | Yes (high) | No | N/2 average |
| **NRZ-L** | Polar | Level depends on bit: 0 = +V, 1 = −V | Yes on long runs | No (long 0s or 1s) | N/2 |
| **NRZ-I** | Polar | 1 = invert level at start of bit, 0 = no change | Yes on long 0s | Only for 1s | N/2 |
| **RZ** | Polar | 1 = +V then 0 V, 0 = −V then 0 V (returns to zero mid-bit) | No | Yes | N (3 levels, 2 changes per bit) |
| **Manchester** | Biphase | Transition in middle of every bit; direction = bit value | No | Yes | N (twice NRZ) |
| **Differential Manchester** | Biphase | Always a mid-bit transition (clock); 0 = transition at bit start, 1 = no transition at start | No | Yes | N |
| **Bipolar AMI** | Bipolar | 0 = 0 V, 1 = alternating +V / −V | No | No for long 0s | N/2 |
| **Pseudoternary** | Bipolar | 1 = 0 V, 0 = alternating +V / −V | No | No for long 1s | N/2 |
| MLT-3 | Multilevel | 1 = move to next level in cycle 0, +, 0, −; 0 = stay | Low | No (needs 4B/5B) | N/4 worst-case fundamental |
| PAM-5 / PAM-4 | Multilevel | Several bits per symbol on 5 or 4 levels | Low | With coding | Lower |

Polarity of a signal can be reversed by a swapped pair: NRZ-L breaks, but **NRZ-I and Differential Manchester survive** because they encode bits as transitions (or absence of them), not as absolute levels.

### Waveforms for the bit pattern 01001110

Legend: `‾` = +V, `_` = −V (or 0 V for unipolar), `-` = 0 V (three-level codes), `|` = transition. Each bit is 6 characters wide; the mid-bit position is the 4th character. NRZ-I assumes the line was at −V before the first bit; Differential Manchester assumes the previous half-bit was +V.

```text
Bits               0     1     0     0     1     1     1     0
Unipolar NRZ    ______|‾‾‾‾‾|___________|‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾|_____
NRZ-L           ‾‾‾‾‾‾|_____|‾‾‾‾‾‾‾‾‾‾‾|_________________|‾‾‾‾‾
NRZ-I           ______|‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾|_____|‾‾‾‾‾|___________
RZ              ___|--|‾‾|--|__|--|__|--|‾‾|--|‾‾|--|‾‾|--|__|--
Manchester      ‾‾‾|_____|‾‾‾‾‾|__|‾‾|_____|‾‾|__|‾‾|__|‾‾‾‾‾|__
Diff Manchester |__|‾‾‾‾‾|__|‾‾|__|‾‾|_____|‾‾‾‾‾|_____|‾‾|__|‾‾
AMI             ------|‾‾‾‾‾|-----------|_____|‾‾‾‾‾|_____|-----
Pseudoternary   ‾‾‾‾‾‾|-----|_____|‾‾‾‾‾|-----------------|_____
```

Reading Manchester: every bit has a mid-bit transition; down (‾ to _) = 0, up (_ to ‾) = 1. Reading Differential Manchester: look only at the **start** of each bit — a transition means 0, no transition means 1.

### Block coding

| Code | Mapping | Overhead | Used in |
|---|---|---|---|
| **4B/5B** | 4 data bits → 5-bit code; codes chosen with at most 1 leading and 2 trailing zeros, so never more than 3 zeros in a row | 25% (100 Mbps → 125 Mbaud) | 100BASE-TX (with MLT-3), FDDI |
| **8B/10B** | 8 → 10 bits; DC-balanced via running disparity; max run length 5; control (K) characters | 25% (1 Gbps → 1.25 Gbaud) | 1000BASE-X (SX/LX), Fibre Channel, PCIe 1.x/2.x, SATA, USB 3.0 |
| 64B/66B | 64 bits + 2-bit sync header, plus scrambler | 3.125% | 10GBASE-R, 40/100G Ethernet |
| 128B/130B | 128 + 2 | ~1.54% | PCIe 3.0 to 5.0 |

4B/5B sample entries: 0000 → 11110, 0001 → 01001, 0010 → 10100, 1111 → 11101. The 16 unused 5-bit codes are used for control (idle `11111`, start/end delimiters) or detected as errors. The resulting stream has enough 1s that NRZ-I or MLT-3 gets frequent transitions.

### Scrambling (no extra bandwidth)

Used with bipolar AMI on long-distance carrier lines to break long zero runs:

- **B8ZS** (North America, T1): 8 consecutive zeros → `000VB0VB`. V = violation (same polarity as previous non-zero pulse), B = bipolar (normal alternation).
  Example, previous pulse +: `1 00000000` → `+ 0 0 0 + − 0 − +`. Previous pulse −: `− 0 0 0 − + 0 + −`.
- **HDB3** (Europe, E1): 4 consecutive zeros → `000V` if the number of non-zero pulses since the last substitution is **odd**, `B00V` if **even**. This keeps the violations alternating, so there is still no DC component.
  Example, previous pulse + and odd count: `1 0000` → `+ 0 0 0 +`.

The receiver recognizes the deliberate AMI violations and restores the zeros. Modern Ethernet uses self-synchronizing scramblers (e.g. x^58 + x^39 + 1 in 64B/66B) instead.

### Analog to digital: PCM

1. **Sampling**: take samples at rate fs ≥ 2 × fmax (Nyquist sampling theorem). Below that, **aliasing** distorts the signal. For band-pass signals fs ≥ 2 × bandwidth.
2. **Quantization**: map each sample to one of L = 2^n levels. Step Δ = (Vmax − Vmin) / L. Maximum quantization error = Δ/2. Signal-to-quantization-noise ratio SQNR ≈ **6.02 n + 1.76 dB**.
3. **Encoding**: each quantized level becomes an n-bit code word. Bit rate = fs × n.

Worked example 1 (digital telephony): voice is filtered to ~4 kHz (300–3,400 Hz content). fs = 2 × 4 kHz = **8,000 samples/s**; n = 8 bits/sample → bit rate = 8,000 × 8 = **64 kbps** (one DS0 channel). Minimum transmission bandwidth for the PCM signal ≈ n × B_analog = 8 × 4 kHz = **32 kHz**. SQNR ≈ 6.02 × 8 + 1.76 = **49.9 dB** (μ-law/A-law companding improves quiet speech).

Worked example 2 (quantization): signal range −20 V to +20 V, L = 8 levels → Δ = 40 / 8 = **5 V**, max error 2.5 V, n = log2 8 = 3 bits per sample.

Worked example 3 (audio CD): 44.1 kHz × 16 bits × 2 channels = **1,411,200 bps ≈ 1.41 Mbps**.

**Delta modulation** sends 1 bit per sample (up or down by δ) — simpler, but suffers slope overload and granular noise.

### Digital to analog: modulation

Carrier: s(t) = A sin(2πft + φ). Change A, f or φ (or A and φ together) according to the data.

| Technique | What changes | Bits per symbol | Bandwidth (d = 0..1 filter factor, S = baud) | Notes |
|---|---|---|---|---|
| **ASK** (OOK) | Amplitude | 1 | B = (1 + d) S | Simple, noise-sensitive; used in optical (on-off keying), RFID |
| **FSK** (BFSK) | Frequency | 1 | B = (1 + d) S + 2Δf | Robust; old modems, Bluetooth (GFSK), caller ID |
| **BPSK** | Phase 0° / 180° | 1 | B = (1 + d) S | Very robust |
| **QPSK** | Phase 45°, 135°, 225°, 315° | 2 | B = (1 + d) S | Satellite, LTE, Wi-Fi low rates |
| **16-QAM** | Amplitude + phase | 4 | B = (1 + d) S | Wi-Fi, LTE |
| **64-QAM / 256-QAM / 1024-QAM** | Amplitude + phase | 6 / 8 / 10 | B = (1 + d) S | Higher rates, need high SNR (Wi-Fi 6 uses 1024-QAM, Wi-Fi 7 4096-QAM) |

Bits per symbol r = log2 M (M = number of constellation points). Bit rate N = S × r.

Worked examples:
- 16-QAM at 1 Mbaud → 1 × log2 16 = **4 Mbps**.
- To send 12 Mbps with 64-QAM: S = 12 / 6 = **2 Mbaud**; with d = 0, bandwidth ≈ 2 MHz.
- ASK, 2,000 bps, d = 1 → S = 2,000 baud, B = (1 + 1) × 2,000 = **4 kHz**.
- Available band 200–300 kHz (100 kHz), d = 1, QPSK: S = B / (1 + d) = 50 kbaud → N = 50 × 2 = **100 kbps**.

A **constellation diagram** plots each symbol as a point: the x axis is the in-phase (I) component, the y axis the quadrature (Q) component. Distance from origin = amplitude, angle = phase. More points mean more bits per symbol but points sit closer together, so less noise is needed to cause an error — the radio steps down from 1024-QAM to QPSK/BPSK as SNR falls (adaptive modulation).

### Analog to analog (brief)

| Technique | Changes | Bandwidth | Example |
|---|---|---|---|
| **AM** | Carrier amplitude follows the message | B_AM = 2B (B = audio bandwidth) | AM radio: 5 kHz audio → 10 kHz channels, 530–1,700 kHz |
| **FM** | Carrier frequency follows the message | B_FM ≈ 2(1 + β)B (Carson's rule) | FM radio: 15 kHz audio, β ≈ 5 → ~180 kHz, 200 kHz channels in 88–108 MHz |
| **PM** | Carrier phase follows the message | B_PM ≈ 2(1 + β)B | Used inside some FM transmitters, digital PSK basis |

FM is more noise-resistant than AM because noise mostly affects amplitude.

## Real-world example

- **10BASE-T Ethernet**: Manchester encoding, 10 Mbps → up to 20 Mbaud; self-clocking, no DC.
- **100BASE-TX**: 4B/5B (100 → 125 Mbaud) then **MLT-3** so the fundamental frequency is only ~31.25 MHz, fitting Cat5.
- **1000BASE-T**: 4D-PAM5 on four pairs at 125 Mbaud each. **1000BASE-SX** fiber: 8B/10B at 1.25 Gbaud.
- **T1 lines**: AMI with B8ZS. **E1**: AMI with HDB3.
- **Phone call**: PCM 8 kHz × 8 bits = 64 kbps (G.711).
- **Wi-Fi / 4G / 5G**: OFDM subcarriers each modulated with BPSK to 1024/4096-QAM depending on SNR.

## Advantages / Disadvantages

| Scheme | Advantages | Disadvantages |
|---|---|---|
| NRZ | Simple, lowest bandwidth | DC component, baseline wander, no self-clocking |
| Manchester / Diff Manchester | Self-clocking, no DC | Needs twice the bandwidth (signal rate = data rate × 2 in worst case) |
| AMI + scrambling | No DC, error detection via violations, low bandwidth | Needs scrambling for long zero runs |
| Block coding | Guaranteed transitions, control codes | Overhead (25% for 4B/5B and 8B/10B) |
| High-order QAM | High spectral efficiency | Needs high SNR, sensitive to noise and distortion |

## Key points to remember

- Line coding = bits to digital signal; modulation = bits on an analog carrier; PCM = analog to bits.
- NRZ: no clock, DC; NRZ-I encodes 1 as a transition. RZ: 3 levels, 2 changes per bit.
- Manchester (IEEE 802.3): 0 = high→low, 1 = low→high at mid-bit. Differential Manchester: transition at start = 0.
- AMI: 1s alternate polarity; pseudoternary is the reverse. B8ZS (8 zeros → 000VB0VB) and HDB3 (4 zeros → 000V or B00V).
- 4B/5B and 8B/10B: 25% overhead; 64B/66B: 3.125%.
- Nyquist sampling: fs ≥ 2 fmax; voice 8 kHz × 8 bits = 64 kbps; SQNR ≈ 6.02n + 1.76 dB.
- r = log2 M; N = S × r; 16-QAM = 4 bits/symbol, 64-QAM = 6, 256-QAM = 8.
- AM bandwidth = 2B; FM ≈ 2(1 + β)B.
- References: [Wikipedia – Line code](https://en.wikipedia.org/wiki/Line_code), [Wikipedia – Manchester code](https://en.wikipedia.org/wiki/Manchester_code), [Wikipedia – Pulse-code modulation](https://en.wikipedia.org/wiki/Pulse-code_modulation), [Wikipedia – Quadrature amplitude modulation](https://en.wikipedia.org/wiki/Quadrature_amplitude_modulation).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
