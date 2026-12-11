# Transmission Media — Interview Questions & Answers

## Basic

### Q1. What is the difference between guided and unguided media?
Guided media confine the signal to a physical path: twisted pair, coaxial cable, optical fiber. Unguided media radiate electromagnetic waves through air or space with no physical conductor: radio waves, microwaves, infrared. Guided media are generally faster, more secure and less interference-prone; unguided media give mobility and avoid cabling.

### Q2. Why are the wires in twisted-pair cable twisted?
Twisting makes external noise couple almost equally into both wires of a pair. The receiver reads the voltage difference between them (differential signalling), so the common noise cancels. Using different twist rates for each pair also reduces crosstalk between pairs.

### Q3. UTP vs STP?
UTP has no shielding, is cheap, thin and flexible, and is used in most offices. STP (or FTP/S/FTP) adds foil and/or braid shielding around pairs or the whole cable for better EMI and crosstalk protection; it costs more, is stiffer, and the shield must be properly grounded or it can make noise worse.

### Q4. What is the maximum length of a Cat5e/Cat6 Ethernet run, and why?
100 m per channel (90 m horizontal permanent link plus up to 10 m of patch cords). Beyond that, attenuation and crosstalk lower the SNR too much, and timing limits of the original CSMA/CD design are exceeded. Cat6 supports 10 Gbps only up to about 55 m; Cat6a supports 10 Gbps at the full 100 m; Cat8 is limited to 30 m.

### Q5. Single-mode vs multi-mode fiber?
Single-mode has a ~9 µm core, uses lasers at 1310/1550 nm, carries one light path, and reaches tens of kilometres. Multi-mode has a 50 or 62.5 µm core, uses LEDs or VCSELs at 850 nm, carries many paths that cause modal dispersion, and reaches only hundreds of metres (e.g. 10G on OM3 about 300 m). SMF optics cost more; MMF is common inside buildings and data centres.

## Intermediate

### Q6. When do you use straight-through, crossover and rollover cables?
Straight-through (same pin-out both ends) connects unlike devices: PC to switch, router to switch. Crossover (T568A one end, T568B the other, swapping pairs 1,2 and 3,6) connects like devices: PC to PC, switch to switch, router to router, and PC to router. Rollover connects to a Cisco console port. Auto-MDI-X on modern ports makes straight vs crossover mostly irrelevant.

### Q7. How does an optical fiber keep light inside the core?
By total internal reflection. The core has a slightly higher refractive index (n1) than the cladding (n2). Light hitting the boundary at an angle greater than the critical angle θc = arcsin(n2/n1) is fully reflected. For n1 = 1.48 and n2 = 1.46, θc ≈ 80.6° from the normal.

### Q8. Why is satellite internet on GEO slow to respond even with high bandwidth?
A GEO satellite is 35,786 km up. Ground to satellite to ground is at least 71,572 km, which at 3×10^5 km/s takes about 239 ms; with slant paths it is up to ~280 ms one-way. A request and reply therefore need roughly 480–560 ms, plus processing. TCP handshakes, TLS setup and interactive apps feel slow even if throughput is high. LEO constellations at ~550 km cut RTT to tens of ms.

### Q9. Compare the 2.4 GHz, 5 GHz and 6 GHz Wi-Fi bands.
2.4 GHz has the longest range and best wall penetration but only 3 non-overlapping channels (1, 6, 11) and heavy interference from Bluetooth and microwave ovens. 5 GHz offers many more channels and higher speeds but shorter range. 6 GHz (Wi-Fi 6E/7) adds a large clean band (up to 59 20-MHz channels in the US) allowing 160/320 MHz channels, but has the shortest range and needs newer devices.

### Q10. What are the three wireless propagation modes?
Ground wave (below ~2 MHz) follows the Earth's surface, e.g. AM radio. Sky wave (~2–30 MHz) is reflected by the ionosphere for very long distances, e.g. shortwave. Line-of-sight (above ~30 MHz) needs a clear straight path between antennas and is limited by the horizon, e.g. FM, TV, microwave, Wi-Fi, satellite.

## Advanced

### Q11. Two microwave towers are each 100 m tall. What is the maximum line-of-sight hop?
With standard atmospheric refraction, d ≈ 4.12 × (√h1 + √h2) km = 4.12 × (10 + 10) = 82.4 km. Without refraction (geometric) it is 3.57 × 20 = 71.4 km. In practice planners also keep the Fresnel zone clear and budget for rain fade, so real hops are often shorter.

### Q12. How much more free-space loss does 5 GHz suffer than 2.4 GHz at the same distance?
FSPL contains a 20 log10(f) term, so the difference is 20 log10(5/2.4) ≈ 6.4 dB. At 100 m, FSPL is about 80.0 dB at 2.4 GHz and 86.4 dB at 5 GHz. Walls absorb higher frequencies more, so the real-world gap is larger, which is why 2.4 GHz covers more area.

### Q13. You need to connect two buildings 2 km apart at 10 Gbps. Which medium and why?
Single-mode fiber with 10GBASE-LR optics (1310 nm, rated 10 km) and LC connectors. Copper is limited to 100 m, multi-mode 10G reaches only ~300–400 m, and a wireless bridge would be weather-dependent and less secure. Fiber between buildings also avoids ground-potential differences and lightning surges that copper would carry.

### Q14. A new 10 Gbps copper link negotiates only 1 Gbps. What do you check?
Cable category (Cat5e and long Cat6 runs cannot do 10GBASE-T at 100 m; you need Cat6a or Cat6 ≤ 55 m), total length including patch cords, poor terminations or untwisted pairs at the jack, damaged or bent cable, EMI near power lines, and whether both NIC and switch port actually support 10GBASE-T. Certify the run with a cable tester for NEXT, insertion loss and length.

### Q15. A fiber link is down. How do you troubleshoot it?
Check that transceivers match (SMF vs MMF, wavelength, speed) and that the fiber type matches the optics. Check TX/RX are crossed correctly (TX on one end to RX on the other). Inspect and clean connectors (dirt is the most common cause). Read DOM/DDM optical power: if RX power is below the transceiver's sensitivity, measure loss with a light meter or OTDR to find breaks, tight bends or bad splices. Too much power on short SMF links can also overload the receiver, requiring an attenuator.
