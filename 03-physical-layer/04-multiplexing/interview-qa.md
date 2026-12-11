# Multiplexing — Interview Questions & Answers

## Basic

### Q1. What is multiplexing and why is it used?
Multiplexing sends several signals at the same time over one shared link. A MUX combines n inputs; a DEMUX separates them at the other end. It makes efficient use of expensive high-capacity links (fiber, coax, radio spectrum) instead of building a separate link for each channel.

### Q2. What are the main types of multiplexing?
FDM (frequency bands, analog), TDM (time slots, digital — synchronous or statistical), WDM (wavelengths of light on fiber, an optical form of FDM), and CDM/CDMA (orthogonal codes, all users at once on the same band). OFDM/OFDMA is the modern variant used in Wi-Fi and 4G/5G.

### Q3. What are guard bands in FDM?
Unused strips of frequency left between adjacent channels so that their signals, which are never perfectly band-limited, do not overlap and interfere. They waste some spectrum: total bandwidth = n × channel width + (n − 1) × guard band.

### Q4. Synchronous TDM vs statistical TDM?
Synchronous TDM gives each input a fixed slot in every frame even if it has nothing to send, so slots can be wasted but no addressing is needed. Statistical TDM assigns slots only to inputs with data; each slot carries an address, and the output link can be slower than the sum of inputs because it is sized for average load. Packet-switched networks are statistically multiplexed.

### Q5. What is WDM?
Wavelength-Division Multiplexing sends multiple signals over one fiber, each on a different wavelength (colour) of light, combined and separated with prisms, gratings or optical filters. CWDM uses 20 nm spacing (up to 18 channels); DWDM uses ~0.8 or 0.4 nm spacing for 40–96+ channels, giving terabits per fiber.

## Intermediate

### Q6. Five channels of 100 kHz each are multiplexed with FDM and 10 kHz guard bands. What is the minimum link bandwidth?
5 × 100 kHz + 4 guard bands × 10 kHz = 500 + 40 = 540 kHz. There are n − 1 guard bands because they sit only between adjacent channels.

### Q7. How is the T1 rate of 1.544 Mbps derived?
24 voice channels × 8 bits = 192 bits plus 1 framing bit = 193 bits per frame. Voice is sampled 8,000 times per second, so 8,000 frames/s × 193 bits = 1,544,000 bps. Equivalently 24 × 64 kbps = 1.536 Mbps of voice plus 8 kbps framing.

### Q8. How is E1 different from T1?
E1 (Europe, India) has 32 time slots of 8 bits per frame at 8,000 frames/s: 32 × 64 kbps = 2.048 Mbps. Slot 0 is used for framing and slot 16 usually for signalling, leaving 30 voice channels. T1 has 24 channels at 1.544 Mbps with a single framing bit per frame. E1 uses HDB3 line coding; T1 uses AMI with B8ZS.

### Q9. How does CDMA let many stations transmit at once on the same frequency?
Each station has an orthogonal chip sequence (e.g. Walsh codes). It sends −1 × code for 0, +1 × code for 1, nothing if silent. The channel adds all signals. A receiver computes the inner product of the received chips with the wanted station's code and divides by the code length; orthogonality makes all other stations' contributions cancel to zero.

### Q10. FHSS vs DSSS?
FHSS hops the carrier across many narrow channels in a pseudo-random pattern (Bluetooth: 79 channels, 1,600 hops/s); interference only hits some hops. DSSS multiplies each bit by a fast chip sequence, spreading it over a wider band (802.11b: 11-chip Barker code, 11 Mchips/s for 1 Mbps); despreading gives processing gain (10 log10 11 ≈ 10.4 dB) against narrowband interference.

## Advanced

### Q11. Four sources at 100 kbps each are TDM-multiplexed with 1 byte per slot and 1 framing bit per frame. Find frame size, frame rate, link rate and slot duration.
Frame = 4 × 8 + 1 = 33 bits. Each source supplies one byte every 8/100,000 s = 80 µs, so frame rate = 12,500 frames/s. Link rate = 33 × 12,500 = 412.5 kbps. Slot duration = 8 bits / 412,500 bps ≈ 19.4 µs; frame duration = 80 µs.

### Q12. Decode this CDMA channel signal: chips [+1 −3 −1 −1], Walsh codes A = [+1 +1 +1 +1], B = [+1 −1 +1 −1], C = [+1 +1 −1 −1], D = [+1 −1 −1 +1].
Inner products divided by 4: A: (1 − 3 − 1 − 1)/4 = −1 → bit 0. B: (1 + 3 − 1 + 1)/4 = +1 → bit 1. C: (1 − 3 + 1 + 1)/4 = 0 → silent. D: (1 + 3 + 1 − 1)/4 = +1 → bit 1.

### Q13. Ten terminals each send 9.6 kbps but are active only 20% of the time. Compare synchronous and statistical TDM link sizing.
Synchronous TDM needs a fixed slot per terminal: 10 × 9.6 = 96 kbps, mostly carrying empty slots. Average offered load is 0.2 × 96 = 19.2 kbps, so a statistical TDM link of roughly 2× average (about 38.4 kbps) with buffering handles typical bursts, plus a small overhead for slot addresses. The trade-off is queueing delay and possible buffer overflow if many terminals burst at once.

### Q14. A provider has one fiber pair between two cities and needs 4 Tbps. What would you propose?
DWDM: e.g. 40 wavelengths × 100 Gbps = 4 Tbps (or 10 × 400G coherent wavelengths) on the 100 GHz C-band grid, using EDFAs every ~80 km to amplify all wavelengths optically, and ROADMs if wavelengths must be added or dropped at intermediate sites. This avoids laying new fiber, the most expensive part.

### Q15. In a CDMA system a nearby phone drowns out a distant one even though codes are orthogonal. Why, and what is the fix?
This is the near-far problem. Orthogonality is perfect only with exact synchronization and equal received power; in practice multipath and timing offsets make codes slightly correlated, so a much stronger nearby signal leaks into the despread output of a weak distant one. The fix is fast closed-loop power control (the base station tells each phone to raise or lower power, up to 1,500 times per second in WCDMA) so all signals arrive at roughly equal power.
