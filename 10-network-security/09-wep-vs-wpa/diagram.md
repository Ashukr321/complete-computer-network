# WEP vs WPA (WPA2, WPA3) — Diagrams

## 1. Evolution of Wi-Fi security

```mermaid
flowchart LR
    W["WEP 1997: RC4, 24-bit IV, CRC-32"] -->|"broken 2001"| WPA["WPA 2003: TKIP, Michael MIC"]
    WPA --> W2["WPA2 2004: AES-CCMP, 4-way handshake"]
    W2 -->|"KRACK 2017, offline cracking"| W3["WPA3 2018: SAE, forward secrecy, PMF"]
```

## 2. WPA2 4-way handshake

```mermaid
sequenceDiagram
    participant C as Client
    participant AP as AccessPoint
    Note over C,AP: Both already hold PMK (from passphrase or 802.1X)
    AP->>C: Msg 1 - ANonce
    Note over C: Generate SNonce, derive PTK
    C->>AP: Msg 2 - SNonce + MIC
    Note over AP: Derive PTK, verify MIC
    AP->>C: Msg 3 - encrypted GTK + MIC, install keys
    C->>AP: Msg 4 - ACK
    Note over C,AP: Encrypted data with AES-CCMP
```

KRACK abused retransmission of message 3 to reinstall an in-use key and reset nonces.

## 3. WPA2/WPA3-Enterprise (802.1X) flow

```mermaid
sequenceDiagram
    participant S as Supplicant
    participant A as Authenticator
    participant R as RADIUS
    S->>A: Associate
    A->>S: EAP Request Identity
    S->>A: EAP Response Identity
    A->>R: RADIUS Access-Request with EAP
    R->>S: EAP-TLS or PEAP exchange relayed by AP
    R->>A: Access-Accept with PMK keying material
    A->>S: EAP Success
    Note over S,A: 4-way handshake derives PTK and GTK
```

## WEP frame weakness

```text
WEP per-packet key = IV (24 bits, sent in clear) || shared key (40 or 104 bits)

+-----------+-------------------------------------------+
| IV 3 bytes| Encrypted [ Data | ICV CRC-32 ]           |
| cleartext |   = Data XOR RC4(IV || Key)               |
+-----------+-------------------------------------------+

Problems:
- 2^24 = 16,777,216 IVs -> repeats quickly -> same keystream reused
- weak IVs leak key bytes (FMS / PTW)
- CRC-32 is linear -> bit flips undetected
- no sequence number -> replay possible

WPA2 CCMP frame:
+--------------+-----------------+---------------------------+---------+
| MAC header   | CCMP hdr 8 bytes| Encrypted data (AES-CTR)  | MIC 8 B |
|              | (48-bit PN)     |                           |CBC-MAC  |
+--------------+-----------------+---------------------------+---------+
```
