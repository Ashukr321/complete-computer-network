# Transmission Media

> Physical Layer · Topic 2

## Definition

A **transmission medium** is the physical path that carries signals between a sender and a receiver. Media are split into **guided (wired)** media, where the signal is confined to a physical conductor (twisted pair, coaxial cable, optical fiber), and **unguided (wireless)** media, where electromagnetic waves travel through air or space (radio, microwave, infrared). The medium sits "below" the physical layer and determines the achievable bandwidth, distance, cost, noise immunity and security.

Related: [Physical layer overview](../01-physical-layer-overview/notes.md) · [Ethernet](../../04-data-link-layer/11-ethernet/notes.md) · [NIC](../../04-data-link-layer/02-nic/notes.md) · [Bandwidth vs throughput](../../01-network-fundamentals/09-bandwidth-vs-throughput/notes.md)

## How it works

1. The transmitter converts bits into a form suited to the medium: voltage on copper, light pulses in fiber, modulated radio waves in air.
2. **Guided media** keep the energy inside the cable: twisting cancels interference in copper, the coax shield blocks it, and **total internal reflection** keeps light inside the fiber core.
3. **Unguided media** radiate energy from an antenna; it spreads out (free-space path loss) and can reflect, refract, diffract and be absorbed.
4. The receiver (NIC, photodiode, antenna) picks up the attenuated signal, and the physical layer decodes it.
5. Each medium has a maximum length or range at a given rate, set by attenuation, dispersion and noise.

## Key concepts / types

### Guided media 1: Twisted pair

Two insulated copper wires twisted together; the twists make external noise hit both wires roughly equally, and the receiver uses the **difference** between them (differential signalling), so noise cancels. Different twist rates per pair reduce **crosstalk**.

| Type | Construction | Use |
|---|---|---|
| **UTP** (unshielded) | No shield, cheapest, flexible | Most office/home Ethernet |
| **STP / FTP / S/FTP** (shielded) | Foil and/or braid around pairs or cable | Factories, high EMI, Cat6a/7/8 runs; shield must be grounded |

| Category | Max bandwidth | Typical Ethernet speed | Max length |
|---|---|---|---|
| Cat5 | 100 MHz | 100 Mbps (100BASE-TX) | 100 m |
| **Cat5e** | 100 MHz | 1 Gbps (1000BASE-T) | 100 m |
| **Cat6** | 250 MHz | 1 Gbps; 10 Gbps up to ~55 m | 100 m (1G) |
| **Cat6a** | 500 MHz | 10 Gbps (10GBASE-T) | 100 m |
| Cat7 (ISO Class F) | 600 MHz | 10 Gbps, shielded, non-RJ-45 connectors in spec | 100 m |
| **Cat8** | 2000 MHz | 25/40 Gbps (25GBASE-T, 40GBASE-T) | **30 m** (data-centre use) |

The **100 m** channel limit (90 m permanent link + 10 m patch cords) applies to Cat5e/6/6a. Connector: **RJ-45** (8P8C). Pin-outs follow **T568A** or **T568B**.

| Pin | T568B | T568A |
|---|---|---|
| 1 | White/orange | White/green |
| 2 | Orange | Green |
| 3 | White/green | White/orange |
| 4 | Blue | Blue |
| 5 | White/blue | White/blue |
| 6 | Green | Orange |
| 7 | White/brown | White/brown |
| 8 | Brown | Brown |

| Cable | Wiring | Traditional use (10/100 Mbps) |
|---|---|---|
| **Straight-through** | Same standard both ends (B–B) | Unlike devices: PC–switch, router–switch |
| **Crossover** | T568A one end, T568B other (pins 1,2 ↔ 3,6) | Like devices: PC–PC, switch–switch, router–router, PC–router |
| **Rollover** | Pins reversed 1↔8 | Console port of Cisco devices |

Modern NICs and switches support **Auto-MDI-X**, so either cable works, and 1000BASE-T uses all four pairs bidirectionally anyway.

### Guided media 2: Coaxial cable

A central copper conductor, insulating dielectric, metallic shield (braid/foil) and outer jacket. The shield gives better noise immunity and higher bandwidth than twisted pair.

| Type | Impedance | Use |
|---|---|---|
| **RG-6** | 75 Ω | Cable TV, satellite dish, cable internet (DOCSIS) — thicker, lower loss at high frequency |
| **RG-59** | 75 Ω | Older CCTV, short analog video runs |
| RG-58 | 50 Ω | Legacy 10BASE2 "thinnet" Ethernet (185 m), radio |
| RG-8 / RG-11 | 50 Ω / 75 Ω | 10BASE5 "thicknet" (500 m) / long trunk runs |

Connectors: F-type (TV), BNC (CCTV, old Ethernet), N-type (RF). Coax Ethernet was a **bus** (multipoint) needing terminators at both ends.

### Guided media 3: Optical fiber

Light travels in a glass **core** surrounded by **cladding** of slightly lower refractive index. Light hitting the boundary at an angle larger than the **critical angle** is completely reflected back — **total internal reflection** — so it zig-zags down the core.

```text
Critical angle: θc = arcsin(n2 / n1)    (n1 = core, n2 = cladding, n1 > n2)
```

Worked example: n1 = 1.48, n2 = 1.46 → n2/n1 = 0.9865 → θc ≈ **80.6°** (measured from the normal). Rays steeper than 80.6° to the normal are trapped in the core. Light in glass travels at c/n ≈ 3×10^8 / 1.48 ≈ **2.03×10^8 m/s**, about **5 µs per km**.

| Feature | Single-mode (SMF) | Multi-mode (MMF) |
|---|---|---|
| Core diameter | 8–10 µm (9/125 µm) | 50 or 62.5 µm |
| Light source | Laser | LED or VCSEL |
| Wavelength | 1310 nm, 1550 nm | 850 nm, 1300 nm |
| Modes | One path, almost no modal dispersion | Many paths, modal dispersion |
| Distance | 10 km to 80+ km (more with amplifiers) | ~300 m (10G on OM3), 400 m (OM4) |
| Cost | Cheaper cable, expensive optics | Cheaper optics, costlier per metre at long reach |
| Jacket colour (common) | Yellow | Orange (OM1/OM2), aqua (OM3/OM4), lime (OM5) |
| Use | Campus backbone, ISP, long haul, submarine | Inside buildings, data centres |

Multi-mode comes as **step-index** (abrupt index change, most dispersion) or **graded-index** (index decreases gradually from centre, rays re-focus, less dispersion).

| Connector | Description |
|---|---|
| **LC** | Small form factor, 1.25 mm ferrule, latch; standard on SFP/SFP+ |
| **SC** | 2.5 mm ferrule, square push-pull |
| ST | Round bayonet twist-lock, older |
| MTP/MPO | Multi-fiber (12/24 fibers) for 40/100/400G parallel optics |

Fiber advantages: huge bandwidth (Tbps with DWDM), very low attenuation (~0.2 dB/km at 1550 nm), immune to EMI, no electrical grounding issues, hard to tap, light and thin. Disadvantages: fragile, needs skilled splicing/termination, optics cost, one-way light (needs a pair or WDM for duplex).

### Unguided media

| Type | Frequency range | Propagation | Uses |
|---|---|---|---|
| **Radio waves** | 3 kHz – 1 GHz | Omnidirectional, penetrate walls, travel far | AM/FM radio, TV, maritime, paging |
| **Microwaves** | 1 – 300 GHz | Unidirectional, line-of-sight, need aligned antennas, blocked by walls/rain | Terrestrial point-to-point links, satellite, cellular, Wi-Fi |
| **Infrared** | 300 GHz – 400 THz | Short range, line-of-sight, cannot pass walls | TV remotes, IrDA, some sensors |

**Terrestrial microwave**: dish antennas on towers, line-of-sight limited by Earth's curvature.

```text
Radio horizon distance (km) ≈ 4.12 × (√h1 + √h2)   h in metres, standard 4/3-Earth refraction
Optical (geometric) horizon  ≈ 3.57 × (√h1 + √h2)
```

Example: two towers of 100 m → 4.12 × (10 + 10) = **82.4 km** radio horizon (71.4 km geometric).

**Satellite microwave**:

| Orbit | Altitude | One-way delay (ground–sat–ground) | Examples |
|---|---|---|---|
| **GEO** | 35,786 km | ≈ 240–280 ms | TV broadcast, VSAT, legacy satellite internet |
| MEO | ~2,000–35,786 km | ~50–150 ms | GPS (~20,200 km), O3b |
| LEO | ~160–2,000 km | ~5–20 ms (RTT ~25–50 ms total with processing) | Starlink (~550 km), Iridium |

GEO worked example: path up + down at nadir = 2 × 35,786 km = 71,572 km. Time = 71,572 / 300,000 km/s ≈ **0.239 s = 239 ms**. Users away from the equator use a slant path, so one-way delay is up to ~280 ms; a request and response therefore take **~480–560 ms** before any processing — painful for TCP handshakes, VoIP and gaming.

**Wi-Fi bands**:

| Band | Range | Non-overlapping 20 MHz channels | Pros | Cons |
|---|---|---|---|---|
| **2.4 GHz** | 2.400–2.4835 GHz | 3 (1, 6, 11) | Best range, wall penetration | Crowded; Bluetooth, microwave ovens interfere |
| **5 GHz** | ~5.15–5.85 GHz | ~25 (region-dependent, some need DFS) | More channels, faster, less interference | Shorter range, weaker through walls |
| **6 GHz** (Wi-Fi 6E/7) | 5.925–7.125 GHz | up to 59 (US) | Clean spectrum, wide 160/320 MHz channels | Shortest range, needs new devices |

Free-space path loss: FSPL(dB) = 20 log10(d_km) + 20 log10(f_MHz) + 32.44.
Example at 100 m: 2.4 GHz → −20 + 67.60 + 32.44 = **80.0 dB**; 5 GHz → −20 + 73.98 + 32.44 = **86.4 dB**. The 5 GHz signal loses ~6.4 dB more over the same distance (20 log10(5/2.4)), and more again through walls — the reason 2.4 GHz reaches further.

### Propagation modes (wireless)

| Mode | Frequencies | How it travels | Example |
|---|---|---|---|
| **Ground wave** | Below ~2 MHz | Follows Earth's curvature, close to the surface | AM radio (long/medium wave) |
| **Sky wave** | ~2–30 MHz | Reflected by the ionosphere back to Earth, multiple hops, very long range | Shortwave/ham radio, international broadcast |
| **Line-of-sight** | Above ~30 MHz | Straight line; antennas must see each other; limited by horizon | FM, TV, microwave links, satellite, Wi-Fi, cellular |

### Comparison of media

| Medium | Bandwidth / speed | Distance (no repeater) | Cost | Interference immunity | Security |
|---|---|---|---|---|---|
| UTP | Up to 10 Gbps (Cat6a) | 100 m | Lowest | Low–medium | Medium (tappable) |
| STP | Up to 40 Gbps (Cat8, 30 m) | 30–100 m | Medium | Medium–high | Medium |
| Coax | ~1–10 Gbps (DOCSIS 3.1 shared) | Hundreds of m to km with amps | Medium | High | Medium |
| MMF | 10–400 Gbps | 300–550 m | Medium–high | Immune to EMI | High (hard to tap) |
| SMF | 100 Gbps–Tbps (DWDM) | 10–80+ km | High optics | Immune to EMI | High |
| Radio / Wi-Fi | Up to multi-Gbps (Wi-Fi 6/7) | Tens of metres | Low (no cabling) | Low | Low (needs WPA2/WPA3) |
| Microwave (terrestrial) | Hundreds of Mbps–Gbps | ~50–80 km per hop | Medium | Rain fade | Medium (focused beam) |
| Satellite | Mbps–hundreds of Mbps | Global | High | Weather | Low–medium (broadcast footprint) |

## Real-world example

A campus network: laptops use Wi-Fi 6 on 5 GHz and 6 GHz; desks use Cat6 UTP to an access switch within 90 m; the access switch uplinks to the building distribution switch over multi-mode OM4 fiber with LC connectors on 10G SFP+ modules; buildings connect to the core and the ISP over single-mode fiber kilometres long. The ISP's cable-TV customers use RG-6 coax into a DOCSIS modem, and a remote rural site uses a GEO satellite link with ~600 ms ping times.

## Advantages / Disadvantages

| Medium | Advantages | Disadvantages |
|---|---|---|
| Twisted pair | Cheap, easy to install, PoE capable | 100 m limit, susceptible to EMI and crosstalk |
| Coaxial | Better shielding and bandwidth than UTP | Bulky, mostly replaced by UTP and fiber for LANs |
| Fiber | Highest bandwidth, longest reach, EMI-immune, secure | Fragile, expensive termination, needs optics |
| Wireless | Mobility, no cabling, quick deployment | Shared medium, interference, lower security, variable performance |

## Key points to remember

- Guided: twisted pair, coax, fiber. Unguided: radio, microwave, infrared.
- Twisting + differential signalling cancels noise; STP adds a grounded shield.
- Cat5e = 1G, Cat6 = 1G (10G ≤ 55 m), Cat6a = 10G at 100 m, Cat8 = 25/40G at 30 m; RJ-45; 100 m channel limit.
- Straight-through for unlike devices, crossover for like devices; Auto-MDI-X removes the issue.
- Coax: RG-6 (cable TV/internet), RG-59 (CCTV), both 75 Ω.
- Fiber works by total internal reflection; θc = arcsin(n2/n1). SMF 9 µm, laser, km; MMF 50/62.5 µm, hundreds of metres. LC and SC connectors.
- GEO satellite: 35,786 km, ~240–280 ms one-way, ~500+ ms RTT.
- Wi-Fi: 2.4 GHz (range, 3 channels), 5 GHz (speed, more channels), 6 GHz (cleanest, shortest range).
- Propagation: ground (< 2 MHz), sky (2–30 MHz, ionosphere), line-of-sight (> 30 MHz).
- References: [Wikipedia – Twisted pair](https://en.wikipedia.org/wiki/Twisted_pair), [Wikipedia – Optical fiber](https://en.wikipedia.org/wiki/Optical_fiber), [Wikipedia – Geostationary orbit](https://en.wikipedia.org/wiki/Geostationary_orbit).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
