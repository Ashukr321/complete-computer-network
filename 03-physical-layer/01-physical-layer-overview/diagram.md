# Physical Layer Overview — Diagrams

## 1. Where the physical layer sits

```mermaid
flowchart TD
    DL["Data Link layer - frames"] --> ENC["Encoding or modulation - bits to signal"]
    ENC --> MED["Transmission medium - copper, fiber, air"]
    MED --> IMP["Impairments - attenuation, distortion, noise"]
    IMP --> DEC["Receiver - sample, decode signal to bits"]
    DEC --> DL2["Data Link layer - rebuild frame, check CRC"]
```

The physical layer only converts bits to signals and back; framing and error detection belong to Layer 2.

## 2. Data-rate limits decision

```mermaid
flowchart LR
    Q["Channel known: bandwidth B"] --> N{"Noise considered?"}
    N -->|"No - ideal"| NY["Nyquist: 2B log2 L"]
    N -->|"Yes - real"| SH["Shannon: B log2 of 1 plus SNR"]
    SH --> PICK["Pick a rate below C"]
    PICK --> NY2["Use Nyquist to find L levels"]
```

Shannon sets the ceiling; Nyquist sizes the number of signal levels needed to reach a chosen rate.

## 3. Collision and broadcast domains of Layer 1 vs higher devices

```mermaid
flowchart TD
    R["Router - separate broadcast domains"] --> SW["Switch - one collision domain per port"]
    R --> SW2["Switch"]
    SW --> H1["Hub - all ports share 1 collision domain"]
    SW --> PC1["PC"]
    H1 --> PA["PC A"]
    H1 --> PB["PC B"]
    H1 --> PCC["PC C"]
    SW2 --> PD["PC D"]
```

Hubs and repeaters extend a collision domain; switches split collision domains; routers split broadcast domains.

## 4. Sine wave parameters

```text
Amplitude
  +A |     ___                 ___
     |   /     \             /     \
   0 |--/-------\-----------/-------\----------> time
     | /         \         /         \
  -A |/           \_______/           \___
     |<------- T (period) ------->|

  f = 1/T     T = 1/f     lambda = v / f
  Phase shift of 90 deg = wave starts a quarter period later
```

## 5. Attenuation and regeneration along a link

```text
Power (dB relative to input)
   0 dB  |####
  -3 dB  |   ####                 cable loss
  -6 dB  |       ####
 +1 dB   |           ######       amplifier +7 dB (noise amplified too)
         |
 Sender ---- cable ---- cable ---- [AMP] ---- cable ----> Receiver
 Sender ---- cable ---- [REPEATER: decode bits, send clean copy] ----> Receiver

 Net gain = sum of dB values:  -3 + 7 - 3 = +1 dB
```

## 6. Transmission modes

```text
Simplex       A  ---------------->  B        one direction only
Half-duplex   A  <------ or ----->  B        both, one at a time
Full-duplex   A  ---------------->  B
              A  <----------------  B        both at the same time
```
