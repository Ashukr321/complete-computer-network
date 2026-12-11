# Data Link Layer Protocols — Diagrams

## 1. Layer 2 sublayers and protocols

```mermaid
flowchart TB
    L3["Network layer: IPv4, IPv6"] --> LLC["LLC sublayer - IEEE 802.2"]
    LLC --> MAC["MAC sublayer"]
    MAC --> ETH["Ethernet 802.3 - CSMA/CD"]
    MAC --> WIFI["Wi-Fi 802.11 - CSMA/CA"]
    MAC --> TOK["Token Ring 802.5 - token passing"]
    L3 --> WAN["WAN data link: PPP, HDLC, SLIP"]
    ETH --> PHY["Physical layer: copper, fiber, radio"]
    WIFI --> PHY
    TOK --> PHY
    WAN --> PHY
```

LAN protocols split Layer 2 into LLC and MAC; WAN serial protocols like PPP and HDLC handle framing directly.

## 2. Frame formats

```text
Ethernet II
+----------+-----+---------+---------+-----------+--------------+-----+
| Preamble | SFD | Dst MAC | Src MAC | EtherType |   Payload    | FCS |
|    7     |  1  |    6    |    6    |     2     |   46-1500    |  4  |
+----------+-----+---------+---------+-----------+--------------+-----+

802.1Q tagged Ethernet (tag inserted after Src MAC)
+---------+---------+------------------------------------+-----------+---------+-----+
| Dst MAC | Src MAC | TPID 0x8100 | PCP 3 | DEI 1 | VID 12 | EtherType | Payload | FCS |
|    6    |    6    |   16 bits   | 3 bit | 1 bit | 12 bit |     2     | 46-1500 |  4  |
+---------+---------+------------------------------------+-----------+---------+-----+
                     \_________ 4-byte 802.1Q tag ______/

PPP (HDLC-like framing, RFC 1662)
+------+---------+---------+----------+-------------+---------+------+
| Flag | Address | Control | Protocol | Information |   FCS   | Flag |
| 0x7E |  0xFF   |  0x03   |  1-2 B   |  variable   | 2 or 4  | 0x7E |
+------+---------+---------+----------+-------------+---------+------+
```

Ethernet uses length-free preamble framing; PPP and HDLC use flag bytes with stuffing.

## 3. CSMA/CD vs CSMA/CA decision flow

```mermaid
flowchart TD
    A["Frame ready"] --> B{"Medium idle?"}
    B -- "No" --> B
    B -- "Yes, wired CSMA/CD" --> C["Transmit and listen"]
    C --> D{"Collision detected?"}
    D -- "No" --> E["Success"]
    D -- "Yes" --> F["Send jam signal"]
    F --> G["Binary exponential backoff, then retry"]
    G --> B
    B -- "Yes, wireless CSMA/CA" --> H["Wait DIFS plus random backoff"]
    H --> I["Optional RTS and CTS"]
    I --> J["Transmit frame"]
    J --> K{"ACK received?"}
    K -- "Yes" --> E
    K -- "No" --> L["Double contention window, retry"]
    L --> B
```

Wired Ethernet detects collisions after they happen; Wi-Fi tries to avoid them and relies on ACKs.
