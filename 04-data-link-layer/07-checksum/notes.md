# Checksum

> Data Link Layer (OSI Layer 2) · Topic 7

## Definition

A **checksum** is a small, fixed-size value computed from a block of data and sent along with it so the receiver can **detect accidental errors** (bit flips caused by noise, faulty hardware, memory corruption) introduced during transmission or storage. The receiver recomputes the value; if it does not match, the data is considered corrupted and is discarded.

The **Internet checksum** used by IPv4, TCP, UDP and ICMP is the **16-bit ones' complement of the ones' complement sum** of all 16-bit words, specified in **RFC 1071** (with incremental update in RFC 1624).

Checksums provide **error detection only** - not error correction and not security (an attacker can simply recompute them).

## Error detection idea

1. Sender and receiver agree on a function `f(data)` -> short code.
2. Sender transmits `data + f(data)`.
3. Receiver computes `f(received data)` and compares with the received code (or runs the function over data + code and checks for a known constant).
4. Mismatch = error detected -> drop (and rely on retransmission, e.g. TCP) or report.

Redundancy is the key: extra bits that depend on the data.

## How it works - Internet checksum algorithm

**Sender:**

1. Set the checksum field to **0**.
2. Split the data into **16-bit words** (pad with one zero byte if the length is odd - padding is not transmitted).
3. Add all words using **ones' complement addition**: whenever a carry comes out of bit 15, **wrap it around** and add it to the least significant bit (end-around carry).
4. Take the **ones' complement** (invert every bit) of the final sum.
5. Put the result in the checksum field.

**Receiver:**

1. Add all 16-bit words **including** the received checksum using ones' complement addition.
2. If the result is **all ones (0xFFFF)** - equivalently its complement is 0 - accept the data; otherwise an error is detected.

### Fully worked binary example

Data = three 16-bit words:

```
W1 = 0110 0110 0110 0000   (0x6660)
W2 = 0101 0101 0101 0101   (0x5555)
W3 = 1000 1111 0000 1100   (0x8F0C)
```

Step 1 - add W1 + W2:

```
      0110 0110 0110 0000
    + 0101 0101 0101 0101
    ---------------------
      1011 1011 1011 0101   (0xBBB5, no carry out)
```

Step 2 - add W3:

```
      1011 1011 1011 0101
    + 1000 1111 0000 1100
    ---------------------
    1 0100 1010 1100 0001   (17 bits: carry out of bit 15)
```

Step 3 - wrap around the carry:

```
      0100 1010 1100 0001
    +                   1
    ---------------------
      0100 1010 1100 0010   (sum = 0x4AC2)
```

Step 4 - ones' complement (invert bits):

```
Sum      = 0100 1010 1100 0010
Checksum = 1011 0101 0011 1101   (0xB53D)
```

**Receiver check (no error)**: W1 + W2 + W3 = 0100 1010 1100 0010, then add the checksum:

```
      0100 1010 1100 0010
    + 1011 0101 0011 1101
    ---------------------
      1111 1111 1111 1111   -> all ones -> data accepted
```

**Receiver check (with error)**: suppose the last bit of W1 flips (0x6660 -> 0x6661). The sum becomes 0x4AC3, and 0x4AC3 + 0xB53D = 0x0000 + carry 1 -> wraps to **0x0001**, which is not 0xFFFF -> **error detected**.

### Real IPv4 header example (hex)

Header words (checksum field set to 0000): `4500 0073 0000 4000 4011 0000 C0A8 0001 C0A8 00C7`

```
4500 + 0073 = 4573
4573 + 0000 = 4573
4573 + 4000 = 8573
8573 + 4011 = C584
C584 + 0000 = C584          (checksum field = 0)
C584 + C0A8 = 1862C -> wrap -> 862C + 1 = 862D
862D + 0001 = 862E
862E + C0A8 = 146D6 -> wrap -> 46D6 + 1 = 46D7
46D7 + 00C7 = 479E
Checksum = NOT 479E = B861
```

The transmitted header contains `B861` in bytes 10-11.

## Key concepts / types

### Where the Internet checksum is used

| Protocol | What is covered | Notes |
|---|---|---|
| IPv4 | **Header only** (20-60 bytes) | Recomputed at **every router** because TTL changes (often incrementally per RFC 1624) |
| IPv6 | No header checksum | Removed for speed - relies on L2 CRC and L4 checksums |
| TCP | **Pseudo-header + TCP header + data** | Mandatory |
| UDP | **Pseudo-header + UDP header + data** | **Optional over IPv4** (0x0000 = no checksum); **mandatory over IPv6** |
| ICMP (v4) | ICMP header + data | ICMPv6 also covers a pseudo-header |

**Pseudo-header** (not transmitted, used only for the calculation): source IP, destination IP, zero byte, protocol number (6 TCP / 17 UDP), TCP/UDP length. It guards against packets delivered to the wrong host or protocol.

### Checksum vs CRC vs Parity vs Hash

| Feature | Parity bit | Internet checksum | CRC (e.g. CRC-32) | Cryptographic hash (SHA-256) / HMAC |
|---|---|---|---|---|
| Size | 1 bit (or 2-D parity) | 16 bits | 8/16/32 bits | 256 bits (hash), MAC with key |
| Computation | XOR of bits | Ones' complement addition | Polynomial division over GF(2) (shift registers) | Complex rounds of compression |
| Speed / cost | Trivial | Very cheap in software | Cheap in hardware | Expensive |
| Detects | All odd-number bit errors; misses even | Most errors; misses reordered words, compensating errors | All single, double, odd errors, all bursts up to 32 bits (CRC-32), very strong | Any change (with overwhelming probability) |
| Protects against malicious change | No | No | No | Hash alone: integrity only if hash is trusted; HMAC/signature: yes |
| Where used | Serial links (UART), memory (ECC is more advanced) | IPv4, TCP, UDP, ICMP | Ethernet FCS, Wi-Fi, PPP, HDLC, ZIP, storage | TLS, file downloads, Git, digital signatures |
| Layer | L1/L2 | L3/L4 | L2 | Application / security |

Other related codes: **Fletcher** and **Adler-32** (positional checksums, stronger than simple sums), **Hamming codes / ECC** (can **correct** single-bit errors).

## Real-world example

A web page download over Ethernet is protected at multiple layers: Ethernet **CRC-32 FCS** on each frame (dropped by the NIC if wrong), **IPv4 header checksum**, **TCP checksum** over the segment, and finally **TLS** with AEAD tags (cryptographic integrity). Wireshark often shows "checksum incorrect" for outgoing packets because of **checksum offloading** - the NIC computes it after the capture point. Disable validation in Wireshark preferences or check `ethtool -k eth0 | grep checksum`.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Very simple and fast to compute in software | Weak: misses errors that cancel out (e.g. +1 in one word, -1 in another) |
| Small overhead (2 bytes) | Does not detect reordering of 16-bit words (addition is commutative) |
| Easy incremental update when a field changes (TTL) | Does not detect insertion/deletion of zero words |
| Endianness-independent result (byte-swap property) | No protection against deliberate tampering |
| | Fails to catch some errors that CRC would catch; roughly 1 in 65,536 random corruptions pass undetected |

## Key points to remember

- Internet checksum = **16-bit ones' complement of the ones' complement sum** of 16-bit words; RFC 1071.
- Sender: zero the field, add words with **end-around carry**, invert. Receiver: sum everything including checksum -> must be **0xFFFF**.
- IPv4 checksum covers **header only** and is recomputed at each hop; **IPv6 has no header checksum**.
- TCP and UDP include a **pseudo-header** (src IP, dst IP, protocol, length).
- UDP checksum optional in IPv4 (0 = unused), mandatory in IPv6.
- Ethernet uses **CRC-32** (FCS) - much stronger than the Internet checksum.
- Parity detects only odd-number bit errors; CRC detects burst errors; hashes/HMACs detect deliberate tampering.
- Checksums detect, they do not correct (Hamming/ECC/FEC correct).

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
