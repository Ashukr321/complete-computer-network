# Transmission Media — Diagrams

## 1. Classification of transmission media

```mermaid
flowchart TD
    TM["Transmission media"] --> G["Guided - wired"]
    TM --> U["Unguided - wireless"]
    G --> TP["Twisted pair"]
    G --> CX["Coaxial cable"]
    G --> FO["Optical fiber"]
    TP --> UTP["UTP - Cat5e, Cat6, Cat6a"]
    TP --> STP["STP - Cat7, Cat8"]
    CX --> RG6["RG-6 and RG-59 - 75 ohm"]
    FO --> SMF["Single-mode - laser, km"]
    FO --> MMF["Multi-mode - LED or VCSEL, hundreds of m"]
    U --> RW["Radio waves - 3 kHz to 1 GHz"]
    U --> MW["Microwaves - 1 to 300 GHz"]
    U --> IR["Infrared - 300 GHz to 400 THz"]
    MW --> TER["Terrestrial"]
    MW --> SAT["Satellite - GEO, MEO, LEO"]
```

Guided media confine the signal to a cable; unguided media radiate it through air or space.

## 2. Which cable for which link (10/100 Mbps without Auto-MDI-X)

```mermaid
flowchart LR
    Q["Connecting two devices"] --> S{"Same device type?"}
    S -->|"Yes - PC to PC, switch to switch"| CR["Crossover - T568A to T568B"]
    S -->|"No - PC to switch, router to switch"| ST["Straight-through - B to B"]
    Q --> CON["Console port"] --> RO["Rollover cable"]
```

Modern Auto-MDI-X ports detect and swap pairs automatically, so either cable usually works.

## 3. GEO satellite delay

```mermaid
sequenceDiagram
    participant A as Ground station A
    participant S as GEO satellite 35786 km
    participant B as Ground station B
    A->>S: Uplink about 120 ms
    S->>B: Downlink about 120 ms
    Note over A,B: One-way about 240 to 280 ms
    B->>S: Reply uplink
    S->>A: Reply downlink
    Note over A,B: Round trip about 480 to 560 ms before processing
```

Distance, not bandwidth, makes GEO links slow to respond.

## 4. Cable cross-sections

```text
Twisted pair (UTP, 4 pairs)        Coaxial cable                 Optical fiber
 ______________________           ________________________       _____________________
|  (o o)  (o o)        |         | jacket                 |     | jacket / buffer     |
|  (o o)  (o o)        |         |  ____________________  |     |   _______________   |
|  4 twisted pairs     |         | | braid/foil shield  | |     |  | cladding n2   |  |
|  no shield (UTP)     |         | |  ______________  | | |     |  |   _______     |  |
|  + foil per pair     |         | | | dielectric   | | | |     |  |  | core  |    |  |
|    in STP/FTP        |         | | |    (*) wire  | | | |     |  |  |  n1   |    |  |
|______________________|         | | |______________| | | |     |  |  |_______|    |  |
                                 | |__________________|  |      |  |_______________|  |
                                 |________________________|     |_____________________|
                                                                 SMF core 9 um, MMF 50/62.5 um
                                                                 cladding 125 um, n1 > n2
```

## 5. Total internal reflection in fiber

```text
            cladding (n2 = 1.46)
 ________________________________________________________
        \        /\        /\        /\        /
         \      /  \      /  \      /  \      /     core (n1 = 1.48)
  light-> \    /    \    /    \    /    \    /   ---->
           \  /      \  /      \  /      \  /
 ___________\/________\/________\/________\/_____________
            cladding

 Angle of incidence > critical angle (arcsin(1.46/1.48) = 80.6 deg) -> light reflected, stays in core
 Multi-mode: many such paths (modal dispersion).  Single-mode: core so thin only one path survives.
```

## 6. Electromagnetic spectrum used for communication

```text
 Frequency:  3 kHz      2 MHz    30 MHz      1 GHz          300 GHz         400 THz
             |----------|--------|-----------|--------------|---------------|
             | ground   |  sky   |   line-of-sight ------------------------->|
             |<------- radio waves -------->|<-- microwaves ->|<- infrared ->|
                AM radio  shortwave  FM, TV   cellular, Wi-Fi   TV remotes
                                              2.4 / 5 / 6 GHz
                                              satellite, radar
```
