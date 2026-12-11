# Line Coding and Modulation — Interview Questions & Answers

## Basic

### Q1. What is line coding?
Line coding converts a sequence of bits into a digital signal (voltage levels and transitions) for transmission over a baseband medium like copper. Examples: NRZ, Manchester, AMI, MLT-3, PAM-5. It determines bandwidth needs, DC content, and whether the receiver can recover the clock from the signal.

### Q2. Line coding vs modulation?
Line coding maps bits directly to a digital (baseband) signal. Modulation changes the amplitude, frequency or phase of an analog carrier to carry bits over a band-pass channel such as radio, a phone line or coax. Ethernet over copper uses line coding; Wi-Fi, DSL and cellular use modulation (QAM/OFDM).

### Q3. What is a DC component and why is it a problem?
A DC component is a non-zero average voltage (zero-frequency energy), produced by long runs at one level, e.g. unipolar NRZ or NRZ with many 1s. Transformers and capacitive coupling block DC, so the signal is distorted; it also wastes power. Bipolar and biphase codes (AMI, Manchester) have no DC component.

### Q4. How does Manchester encoding work?
Each bit period has a transition in the middle. In the IEEE 802.3 convention, 0 is a high-to-low transition and 1 is low-to-high (some textbooks use the opposite). The guaranteed mid-bit transition makes it self-clocking with no DC, at the cost of double the signal rate. Used in 10 Mbps Ethernet.

### Q5. What is PCM and what is the bit rate of a standard voice channel?
Pulse Code Modulation samples an analog signal, quantizes each sample to one of 2^n levels and encodes it as n bits. Voice up to 4 kHz is sampled at 8,000 samples/s (Nyquist rate) with 8 bits per sample: 8,000 × 8 = 64 kbps, the DS0 rate.

## Intermediate

### Q6. What is baseline wandering and how do codes avoid it?
The receiver decides 0 or 1 by comparing to a running average of received power (the baseline). A long run of the same level shifts that average and causes wrong decisions. Codes with frequent transitions and zero average (Manchester, AMI with scrambling, block-coded streams) prevent it.

### Q7. Manchester vs Differential Manchester?
Both have a mid-bit transition for clocking. Manchester encodes the bit by the direction of the mid-bit transition. Differential Manchester encodes the bit by whether there is a transition at the start of the bit period (transition = 0, none = 1). Because it uses presence of transitions rather than direction, Differential Manchester is immune to swapped polarity. It was used in Token Ring (802.5).

### Q8. Why does 100BASE-TX use 4B/5B and MLT-3?
4B/5B maps each 4-bit group to a 5-bit code with at most three consecutive zeros, guaranteeing transitions for clock recovery (100 Mbps becomes 125 Mbaud) and providing control symbols. MLT-3 then cycles through three levels (0, +, 0, −) only on 1s, so the worst-case fundamental frequency is 125/4 = 31.25 MHz, which fits within Cat5 bandwidth and reduces EMI.

### Q9. Explain B8ZS and HDB3.
Both are scrambling techniques for AMI that replace long zero runs with patterns containing intentional bipolar violations. B8ZS (T1) replaces 8 zeros with 000VB0VB. HDB3 (E1) replaces 4 zeros with 000V if the number of pulses since the last substitution is odd, or B00V if even, so violations alternate and no DC builds up. The receiver detects the violations and restores the zeros, without increasing bandwidth.

### Q10. What is QAM and how many bits does 16-QAM carry per symbol?
QAM varies both amplitude and phase of the carrier; each combination is a point on a constellation diagram. With M points, each symbol carries log2 M bits: 16-QAM carries 4 bits, 64-QAM 6, 256-QAM 8, 1024-QAM 10. Bit rate = baud × bits per symbol, so 16-QAM at 1 Mbaud gives 4 Mbps.

## Advanced

### Q11. Encode 01001110 in NRZ-I starting from a low level, and in AMI.
NRZ-I inverts on each 1: levels are low, high, high, high, low, high, low, low. AMI puts 0 V for each 0 and alternates polarity for 1s: 0, +, 0, 0, −, +, −, 0.

### Q12. A signal has a maximum frequency of 20 kHz. Sampled with 16 bits per sample, what is the minimum bit rate for stereo?
Nyquist sampling rate = 2 × 20 kHz = 40,000 samples/s. Per channel: 40,000 × 16 = 640 kbps; stereo: 1.28 Mbps. CDs actually sample at 44.1 kHz to leave room for a practical anti-alias filter: 44,100 × 16 × 2 = 1.4112 Mbps.

### Q13. You must send 12 Mbps over a channel. What baud and bandwidth are needed with 64-QAM and d = 0? What if SNR drops?
64-QAM carries 6 bits/symbol, so S = 12 / 6 = 2 Mbaud; with d = 0, B = (1 + d) × S = 2 MHz. If SNR drops, the constellation points become indistinguishable and the error rate rises, so the link falls back (adaptive modulation) to 16-QAM (4 bits, 8 Mbps in 2 MHz) or QPSK (2 bits, 4 Mbps). Shannon C = B log2(1 + SNR) explains why higher orders need higher SNR.

### Q14. How many bits per sample are needed for an SQNR of at least 60 dB?
SQNR ≈ 6.02n + 1.76 dB. 6.02n ≥ 58.24, so n ≥ 9.67, giving n = 10 bits (SQNR ≈ 61.96 dB). Each extra bit adds about 6 dB.

### Q15. A link works with one cable but fails after a pair is wired with reversed polarity. Which line codes would survive, and why?
Codes that encode bits as the presence or absence of a transition, not absolute level or direction, survive inversion: NRZ-I and Differential Manchester. NRZ-L and Manchester invert every bit. AMI is also unaffected because both +V and −V mean 1. Modern Ethernet PHYs detect and correct pair polarity automatically during link-up.
