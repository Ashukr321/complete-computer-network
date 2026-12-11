# Multiplexing — Diagrams

## 1. MUX and DEMUX

```mermaid
flowchart LR
    S1["Source 1"] --> MUX["Multiplexer"]
    S2["Source 2"] --> MUX
    S3["Source 3"] --> MUX
    MUX -->|"One shared link carrying n channels"| DEMUX["Demultiplexer"]
    DEMUX --> D1["Destination 1"]
    DEMUX --> D2["Destination 2"]
    DEMUX --> D3["Destination 3"]
```

n input lines share one physical link; the demultiplexer uses the same rule (frequency, slot, wavelength or code) to split them apart.

## 2. Types of multiplexing

```mermaid
flowchart TD
    M["Multiplexing"] --> AN["Analog"]
    M --> DG["Digital"]
    AN --> FDM["FDM - frequency bands"]
    AN --> WDM["WDM - wavelengths in fiber"]
    WDM --> CW["CWDM - 20 nm spacing"]
    WDM --> DW["DWDM - 0.8 or 0.4 nm spacing"]
    DG --> TDM["TDM - time slots"]
    TDM --> SYN["Synchronous - fixed slots, T1 and E1"]
    TDM --> STAT["Statistical - dynamic slots with address"]
    M --> CDM["CDM - orthogonal codes, CDMA"]
    M --> SS["Spread spectrum - FHSS and DSSS"]
```

FDM and WDM split the spectrum, TDM splits time, CDM lets everyone transmit at once with different codes.

## 3. CDMA encode and decode

```mermaid
sequenceDiagram
    participant A as Station A
    participant B as Station B
    participant CH as Shared channel
    participant RX as Receiver for B
    Note over A,B: Code A is 1 1 1 1, code B is 1 minus1 1 minus1
    A->>CH: Bit 0 sent as -1 x code A
    B->>CH: Bit 1 sent as +1 x code B
    Note over CH: Signals add chip by chip
    CH->>RX: Combined chips
    Note over RX: Inner product with code B, divide by 4, result +1 means bit 1
```

Orthogonal codes make every other station's contribution sum to zero at the receiver.

## 4. FDM spectrum with guard bands

```text
 Amplitude
   |   ___________      ___________      ___________      ___________      ___________
   |  |   Ch 1    |    |   Ch 2    |    |   Ch 3    |    |   Ch 4    |    |   Ch 5    |
   |  |  100 kHz  |    |  100 kHz  |    |  100 kHz  |    |  100 kHz  |    |  100 kHz  |
   |__|___________|____|___________|____|___________|____|___________|____|___________|___> f
                   <-->             <-->             <-->             <-->
                  10 kHz guard bands (4 of them)

   Total = 5 x 100 + 4 x 10 = 540 kHz
```

## 5. Synchronous vs statistical TDM

```text
Inputs this cycle:  A has data, B idle, C has data, D idle

Synchronous TDM frame (fixed slot per input, empty slots wasted):
 | F | A1 | -- | C1 | -- |      F = framing bit,  -- = empty slot

Statistical TDM frame (only active inputs, each slot carries an address):
 | F | addr A : A1 | addr C : C1 |

T1 frame:  | F | Ch1 8b | Ch2 8b | ... | Ch24 8b |   = 1 + 24 x 8 = 193 bits
           8000 frames per s  ->  193 x 8000 = 1.544 Mbps

E1 frame:  | TS0 framing | TS1 ... TS15 | TS16 signalling | TS17 ... TS31 |  = 32 x 8 = 256 bits
           8000 frames per s  ->  256 x 8000 = 2.048 Mbps, 30 voice channels
```

## 6. WDM on a fiber

```text
  lambda1 (1550.12 nm) --\                                          /--> lambda1
  lambda2 (1550.92 nm) ---\    +-----+                  +-------+  /---> lambda2
  lambda3 (1551.72 nm) ----+-->| MUX |==== one fiber ===| DEMUX |-+----> lambda3
  lambda4 (1552.52 nm) ---/    +-----+     (EDFA amps)  +-------+  \---> lambda4
                                                                   
  DWDM 100 GHz grid = about 0.8 nm spacing.   80 channels x 100 Gbps = 8 Tbps per fiber pair
```

## 7. FHSS vs DSSS

```text
FHSS (frequency over time, hop pattern 3,7,1,5,...)
 f8 |
 f7 |        ##
 f5 |                    ##
 f3 |  ##
 f1 |              ##
    +--------------------------> time      each dwell = one hop (Bluetooth 1600 hops per s)

DSSS (one data bit spread by 11-chip Barker code)
 data bit 1:   |‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾‾|
 chips:         + - + + - + + + - - -
 bandwidth grows 11 times, processing gain = 10 log10(11) = 10.4 dB
```
