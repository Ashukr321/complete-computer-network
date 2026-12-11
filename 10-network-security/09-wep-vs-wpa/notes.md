# WEP vs WPA (WPA2, WPA3)

> Network Security · Topic 9

## Definition

**WEP, WPA, WPA2 and WPA3** are successive security protocols for IEEE 802.11 Wi-Fi networks. They provide **authentication** (who may join) and **encryption/integrity** (protecting frames over the air).

| Protocol | Year | Basis |
|----------|------|-------|
| WEP (Wired Equivalent Privacy) | 1997 (original 802.11) | RC4 stream cipher |
| WPA (Wi-Fi Protected Access) | 2003 | Interim fix: TKIP on RC4, runs on WEP hardware |
| WPA2 | 2004 | IEEE 802.11i: AES-CCMP mandatory |
| WPA3 | 2018 | SAE handshake, PMF mandatory, 192-bit suite |

## How it works

General flow for a modern (WPA2/WPA3) network:

1. **Discovery**: client finds the AP via beacons/probe responses advertising the security type (RSN IE).
2. **802.11 open authentication + association**.
3. **Authentication / key establishment**:
   - Personal: both sides derive the **PMK** from a passphrase (WPA2: PBKDF2 with SSID; WPA3: SAE exchange).
   - Enterprise: **802.1X/EAP** with a RADIUS server authenticates the user, producing the PMK.
4. **4-way handshake** (EAPOL): confirms both know the PMK and derives a fresh **PTK** (per-session unicast key) and delivers the **GTK** (group key for broadcast/multicast).
5. **Encrypted data transfer** using CCMP (AES) or GCMP.

### WPA2 4-way handshake

1. AP → Client: **ANonce**.
2. Client generates SNonce, computes `PTK = PRF(PMK, ANonce, SNonce, AP MAC, Client MAC)`; sends **SNonce + MIC**.
3. AP derives PTK, verifies MIC, sends **GTK (encrypted) + MIC**, and tells client to install keys.
4. Client → AP: **ACK**. Both install keys.

## Key concepts / types

### WEP and why it is broken

- RC4 with a 40-bit (WEP-64) or 104-bit (WEP-128) static key concatenated with a **24-bit IV**.
- 24-bit IV = only ~16.7 million values; on a busy network IVs repeat within hours (birthday: likely collision after ~5,000 packets), causing **keystream reuse**.
- IV is sent in cleartext; certain "weak IVs" leak key bytes (**FMS attack**, 2001; later PTW attack cracks a key with ~40,000–85,000 packets in minutes).
- Integrity check **CRC-32 (ICV)** is linear, not cryptographic, so packets can be modified (bit-flipping) without detection.
- No replay protection, shared static key for all users, no key management.
- Tools: aircrack-ng. Wi-Fi Alliance retired WEP in 2004.

### WPA (TKIP)

- **TKIP** (Temporal Key Integrity Protocol): still RC4, but per-packet key mixing, 48-bit IV/sequence counter (replay protection), and rekeying.
- **MIC "Michael"**: 64-bit message integrity code replacing CRC-32 (weak, with countermeasures that shut the network for 60 s on repeated failures).
- Designed as a firmware upgrade for WEP hardware. TKIP is now deprecated (Beck-Tews attack 2008).

### WPA2 (AES-CCMP)

- **CCMP** = AES in Counter mode (encryption) with CBC-MAC (integrity), 128-bit key, 48-bit packet number for replay protection.
- **4-way handshake** for fresh keys per session.
- Weaknesses:
  - **Offline dictionary attack** on WPA2-Personal: capture the handshake (or PMKID) and brute-force weak passphrases (hashcat).
  - **KRACK** (Key Reinstallation Attack, 2017): replaying message 3 of the handshake forces nonce reuse, allowing decryption/injection. Fixed by client/AP patches, not a protocol replacement.
  - No forward secrecy: knowing the passphrase plus a captured handshake decrypts past traffic.
  - Management frames unprotected unless 802.11w (PMF) enabled (deauth attacks).

### WPA3

- **SAE** (Simultaneous Authentication of Equals, "Dragonfly" key exchange, RFC 7664) replaces PSK: password-authenticated key exchange resistant to offline dictionary attacks; each guess requires interaction with the AP.
- **Forward secrecy**: compromising the password later does not decrypt past captured sessions.
- **PMF (802.11w) mandatory**: protects deauth/disassoc frames.
- **WPA3-Enterprise 192-bit mode** (CNSA suite): GCMP-256, HMAC-SHA-384, ECDH/ECDSA with 384-bit curves.
- **Enhanced Open (OWE)**: encryption on open networks without password (companion spec).
- **Transition mode** (WPA2 + WPA3 mixed) allows downgrade attacks. Dragonblood (2019) found side-channel issues in early implementations, since patched.

### Personal vs Enterprise

| Aspect | Personal (PSK / SAE) | Enterprise (802.1X) |
|--------|----------------------|---------------------|
| Credentials | One shared passphrase | Per-user credentials or certificates |
| Authentication server | None (AP) | RADIUS server (e.g. FreeRADIUS, NPS, Cisco ISE) |
| Protocol | PSK (WPA2) / SAE (WPA3) | EAP methods: EAP-TLS, PEAP-MSCHAPv2, EAP-TTLS |
| Revocation | Change password for everyone | Disable one user account |
| Typical use | Home, small office | Corporate, university (eduroam) |

### Comparison table

| Feature | WEP | WPA | WPA2 | WPA3 |
|---------|-----|-----|------|------|
| Cipher | RC4 | RC4 (TKIP) | AES (CCMP) | AES (CCMP-128 / GCMP-256) |
| Key size | 40/104-bit + 24-bit IV | 128-bit | 128-bit | 128-bit (Personal), 192-bit suite (Enterprise) |
| IV / packet number | 24-bit | 48-bit | 48-bit | 48-bit |
| Integrity | CRC-32 | Michael MIC | CBC-MAC (CCMP) | CCMP / GCMP, SHA-384 in 192-bit |
| Key management | Static, manual | 4-way handshake | 4-way handshake | SAE + 4-way handshake |
| Auth (Personal) | Shared key | PSK | PSK | SAE |
| Forward secrecy | No | No | No | Yes |
| PMF | No | No | Optional | Mandatory |
| Main attacks | FMS/PTW key recovery in minutes | TKIP attacks (Beck-Tews) | Offline dictionary, KRACK | Dragonblood (implementation), downgrade in transition mode |
| Status | Broken, never use | Deprecated | Acceptable with strong passphrase | Recommended |

## Real-world example

A company network uses **WPA3-Enterprise with EAP-TLS**: each laptop has a certificate from the corporate CA, the AP forwards EAP to a RADIUS server, and a lost laptop is revoked by revoking its certificate. The guest SSID uses **WPA3-Personal (SAE)** with a rotated passphrase, or OWE, on an isolated VLAN.

## Key points to remember

- WEP: RC4 + 24-bit IV + CRC-32, broken in minutes (FMS/PTW). Never use.
- WPA: TKIP + Michael MIC, a stopgap on WEP hardware; deprecated.
- WPA2: AES-CCMP, 4-way handshake (ANonce, SNonce, PTK, GTK); vulnerable to offline dictionary and KRACK (patched).
- WPA3: SAE (Dragonfly), forward secrecy, PMF mandatory, 192-bit Enterprise mode, OWE for open networks.
- Personal = shared passphrase; Enterprise = 802.1X + EAP + RADIUS, per-user credentials.
- Strong defence today: WPA3 (or WPA2-AES with long passphrase), PMF on, disable WPS.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
