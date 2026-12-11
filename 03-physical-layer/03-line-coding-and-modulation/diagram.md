# Line Coding and Modulation — Diagrams

## 1. The four conversions

```mermaid
flowchart TD
    DD["Digital data"] -->|"Line coding, block coding, scrambling"| DS["Digital signal"]
    AD["Analog data"] -->|"PCM, delta modulation"| DS
    DD -->|"ASK, FSK, PSK, QAM"| AS["Analog signal"]
    AD -->|"AM, FM, PM"| AS
```

Pick the conversion by what the data is and what the channel can carry: baseband wire carries digital signals, band-pass channels need a carrier.

## 2. Line coding families

```mermaid
flowchart TD
    LC["Line coding"] --> UNI["Unipolar - NRZ"]
    LC --> POL["Polar"]
    LC --> BIP["Bipolar"]
    LC --> MUL["Multilevel - MLT-3, PAM-4, PAM-5, 2B1Q"]
    POL --> NRZ["NRZ-L and NRZ-I"]
    POL --> RZ["RZ"]
    POL --> BIPH["Biphase - Manchester, Differential Manchester"]
    BIP --> AMI["AMI and pseudoternary"]
    AMI --> SCR["Scrambling - B8ZS, HDB3"]
```

Biphase codes buy self-clocking with double bandwidth; bipolar codes remove DC and use scrambling for long zero runs.

## 3. PCM pipeline

```mermaid
flowchart LR
    A["Analog voice, max 4 kHz"] --> F["Low-pass anti-alias filter"]
    F --> S["Sampler - 8000 samples per s"]
    S --> Q["Quantizer - 256 levels"]
    Q --> E["Encoder - 8 bits per sample"]
    E --> D["Digital stream - 64 kbps"]
```

Sampling at twice the highest frequency avoids aliasing; bit rate = sampling rate x bits per sample.

## 4. Line coding waveforms for 01001110

```text
Legend: ‾ = +V   _ = -V (0 V for unipolar)   - = 0 V   | = transition   6 chars per bit, mid-bit = 4th char

Bits               0     1     0     0     1     1     1     0
Unipolar NRZ    ______|‾‾‾‾‾|___________|‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾|_____
NRZ-L           ‾‾‾‾‾‾|_____|‾‾‾‾‾‾‾‾‾‾‾|_________________|‾‾‾‾‾
NRZ-I           ______|‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾|_____|‾‾‾‾‾|___________
RZ              ___|--|‾‾|--|__|--|__|--|‾‾|--|‾‾|--|‾‾|--|__|--
Manchester      ‾‾‾|_____|‾‾‾‾‾|__|‾‾|_____|‾‾|__|‾‾|__|‾‾‾‾‾|__
Diff Manchester |__|‾‾‾‾‾|__|‾‾|__|‾‾|_____|‾‾‾‾‾|_____|‾‾|__|‾‾
AMI             ------|‾‾‾‾‾|-----------|_____|‾‾‾‾‾|_____|-----
Pseudoternary   ‾‾‾‾‾‾|-----|_____|‾‾‾‾‾|-----------------|_____

NRZ-L: 0 = +V, 1 = -V.   NRZ-I: 1 = invert (starts at -V).   Manchester IEEE 802.3: 0 = high->low, 1 = low->high.
Diff Manchester: transition at bit start = 0 (previous level +V).   AMI: 1s alternate +, -.   Pseudoternary: 0s alternate.
```

## 5. Digital-to-analog modulation of bits 1 0 1 1

```text
Bits:        1          0          1          1
ASK:     /\/\/\/\   __________   /\/\/\/\   /\/\/\/\      carrier on = 1, off (or low) = 0
FSK:     /\/\/\/\   /\  /\  /\   /\/\/\/\   /\/\/\/\      high frequency = 1, low frequency = 0
BPSK:    /\/\/\/\   \/\/\/\/     /\/\/\/\   /\/\/\/\      phase 0 deg = 1, 180 deg = 0
```

## 6. Constellation diagrams

```text
        QPSK (2 bits/symbol)                    16-QAM (4 bits/symbol)
               Q                                        Q
               |                                        |
        01  *  |  *  00                      *    *     |     *    *
               |                                        |
     ----------+----------  I                *    *     |     *    *
               |                           -------------+-------------  I
        11  *  |  *  10                      *    *     |     *    *
               |                                        |
               |                             *    *     |     *    *

  Each point = one symbol. Angle = phase, distance from origin = amplitude.
  M points -> log2 M bits per symbol. Closer points -> more bits but less noise margin.
  Labels use Gray code: neighbours differ by one bit, so a small error flips only one bit.
```

## 7. B8ZS substitution

```text
Data:            1    0  0  0  0  0  0  0  0    1
AMI (problem):   +    0  0  0  0  0  0  0  0    -      8 zeros = no transitions, clock lost
B8ZS:            +    0  0  0  +  -  0  -  +    -
                                V  B     V  B           V = deliberate violation, B = normal bipolar
Receiver sees violations in positions 4 and 7 -> knows it is a substitution -> restores 00000000
```
