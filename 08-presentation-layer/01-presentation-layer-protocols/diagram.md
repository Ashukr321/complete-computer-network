# Presentation Layer Protocols — Diagrams

## 1. Presentation layer processing pipeline

```mermaid
flowchart LR
    subgraph SND["Sender"]
        A1["Application data (native format)"] --> A2["Translate to common transfer syntax"]
        A2 --> A3["Compress"]
        A3 --> A4["Encrypt"]
    end
    A4 -->|"Session, transport and lower layers"| B4
    subgraph RCV["Receiver"]
        B4["Decrypt"] --> B3["Decompress"]
        B3 --> B2["Translate to local syntax"]
        B2 --> B1["Application data (native format)"]
    end
```

The receiver reverses each step in the opposite order.

## 2. Layer 6 protocols grouped by function

```mermaid
flowchart TD
    P["Presentation layer (Layer 6)"] --> T["Translation and representation"]
    P --> E["Encryption"]
    P --> C["Compression and media formats"]
    T --> T1["ASCII, EBCDIC, Unicode"]
    T --> T2["XDR, ASN.1 with BER or DER"]
    T --> T3["MIME, LPP"]
    E --> E1["SSL / TLS (placement debated)"]
    C --> C1["JPEG, GIF, PNG"]
    C --> C2["MPEG, MP3, MIDI"]
```

## 3. Where Layer 6 functions live in TCP/IP

```text
      OSI model                    TCP/IP model
+-------------------+        +------------------------------+
| 7 Application     |        |                              |
+-------------------+        |  Application                 |
| 6 Presentation    |  --->  |  (HTTP + TLS library,        |
+-------------------+        |   MIME, JSON, gzip, UTF-8)   |
| 5 Session         |        |                              |
+-------------------+        +------------------------------+
| 4 Transport       |  --->  |  Transport (TCP / UDP)       |
+-------------------+        +------------------------------+
| 3 Network         |  --->  |  Internet (IP)               |
+-------------------+        +------------------------------+
| 2 Data link       |  --->  |  Link / Network access       |
| 1 Physical        |        |                              |
+-------------------+        +------------------------------+
```

## 4. ASN.1 BER TLV encoding example

```text
Value: INTEGER 5          Value: OCTET STRING "hi"

+------+--------+-------+   +------+--------+-----------+
| Type | Length | Value |   | Type | Length | Value     |
| 0x02 | 0x01   | 0x05  |   | 0x04 | 0x02   | 0x68 0x69 |
+------+--------+-------+   +------+--------+-----------+
```

BER encodes every value as Type-Length-Value, so any machine can parse it without knowing native layouts.
