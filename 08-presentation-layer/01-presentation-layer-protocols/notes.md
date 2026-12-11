# Presentation Layer Protocols

> Presentation Layer (OSI Layer 6) · Topic 1

## Definition

The **Presentation Layer (Layer 6 of the OSI model)** is responsible for the **syntax and semantics** of the information exchanged between two systems. It makes sure data sent by the application layer of one system can be **read and understood** by the application layer of another, regardless of differences in internal data representation. It is often called the **"translator" or "syntax layer"** of the network.

In the TCP/IP model there is no separate presentation layer - its functions are performed by the **application** itself (libraries, file formats, TLS libraries, serialization frameworks).

## Functions

| Function | What it does | Examples |
|---|---|---|
| Translation / data representation | Converts between different encodings, byte orders and data structures into a common, agreed format | ASCII <-> EBCDIC, big-endian vs little-endian, XDR, ASN.1 |
| Encryption / decryption | Protects confidentiality of data | SSL/TLS (placement debated), historically application-level crypto |
| Compression / decompression | Reduces the number of bits to transmit | JPEG, MPEG, GIF, gzip-like schemes |
| Serialization / marshalling | Turns in-memory objects into a byte stream and back | ASN.1 BER/DER, XDR, (modern: JSON, Protobuf) |
| Character set handling | Agree on how text characters map to bytes | ASCII, EBCDIC, Unicode (UTF-8, UTF-16) |

## How it works

1. The **sending application** hands data in its local (native) format to the presentation layer.
2. The presentation layer **translates** it into a common **transfer syntax** (e.g. ASN.1 BER, XDR, network byte order).
3. It optionally **compresses** the data to save bandwidth.
4. It optionally **encrypts** the data for confidentiality.
5. The result is passed to the **session layer** and down the stack.
6. On the receiving side the process reverses: **decrypt -> decompress -> translate** from the transfer syntax into the receiver's local syntax.
7. The receiving application gets data it can interpret correctly even if the hardware, OS or character set is different.

**Abstract syntax** = what the data structures mean (e.g. an ASN.1 type definition). **Transfer syntax** = how they are encoded as bits on the wire (e.g. BER).

## Key concepts / types (protocols and formats)

### Protocols and formats commonly listed at Layer 6

| Protocol / format | Category | Description |
|---|---|---|
| SSL / TLS | Encryption | Encrypts/decrypts data for applications; often listed at L6, though it runs over TCP and is called by the application (see below) |
| MIME | Data format / encoding | Multipurpose Internet Mail Extensions (RFC 2045-2049). Describes content type (`Content-Type: image/png`) and encodes binary data as text (Base64, quoted-printable) for email; also used by HTTP |
| XDR | Data representation | External Data Representation (RFC 4506) by Sun - standard big-endian encoding used by Sun RPC and NFS |
| ASN.1 | Abstract syntax notation | ITU-T X.680 language to describe data structures independent of machine; used by SNMP, X.509 certificates, LDAP, telecom |
| BER / DER / PER | Transfer syntax (encoding rules) | Encoding rules for ASN.1: Basic (TLV - type, length, value), Distinguished (canonical, used in X.509), Packed (compact) |
| JPEG, GIF, PNG, TIFF | Image formats / compression | JPEG lossy, GIF lossless (LZW, 256 colours), PNG lossless |
| MPEG, MP3, MIDI, QuickTime | Audio/video formats / compression | MPEG for video/audio streams |
| ASCII | Character encoding | 7-bit code, 128 characters |
| EBCDIC | Character encoding | 8-bit IBM mainframe encoding; must be translated to/from ASCII |
| Unicode (UTF-8, UTF-16) | Character encoding | Universal character set; UTF-8 is ASCII-compatible and dominant on the web |
| LPP | Lightweight Presentation Protocol | RFC 1085 - provides OSI presentation services on top of TCP/IP to support OSI applications (e.g. CMIP over TCP/IP, "CMOT") |
| AFP | Apple Filing Protocol | Sometimes listed at L6/L7 |
| NCP | NetWare Core Protocol | Sometimes listed at L6/L7 |

### The SSL/TLS placement debate

| Argument | Layer |
|---|---|
| It performs encryption, a classic L6 function | Presentation (6) |
| It sets up and maintains a secure session with handshake and resumption | Session (5) |
| It runs on top of TCP and provides a secure transport to applications (the name says "Transport Layer Security") | Between transport (4) and application (7) |
| In TCP/IP model | Part of the application layer (implemented by libraries the application calls, e.g. OpenSSL) |

Interview answer: "OSI textbooks usually place TLS at the presentation layer because of encryption, but in practice it sits between TCP and the application, and in the TCP/IP model it belongs to the application layer."

### Character encodings compared

| Encoding | Bits | Characters | Use |
|---|---|---|---|
| ASCII | 7 | 128 | English text, protocols (HTTP headers, SMTP) |
| Extended ASCII (ISO-8859-1) | 8 | 256 | Western European |
| EBCDIC | 8 | 256 | IBM mainframes (z/OS, AS/400) |
| UTF-8 | 8-32 (1-4 bytes) | All Unicode | Web, Linux, JSON |
| UTF-16 | 16-32 (2-4 bytes) | All Unicode | Windows internals, Java, JavaScript strings |

### Byte order (endianness)

- **Big-endian** = most significant byte first ("network byte order", used in TCP/IP headers).
- **Little-endian** = least significant byte first (x86 CPUs).
- Functions `htons()`, `htonl()`, `ntohs()`, `ntohl()` convert host to network byte order - a presentation-layer style task done by the application.

## Real-world example

Sending an email with a photo attachment:

- The JPEG image is already **compressed** (presentation function).
- **MIME** labels it `Content-Type: image/jpeg` and encodes the binary bytes in **Base64** so it can travel over 7-bit SMTP.
- The SMTP connection is upgraded with **STARTTLS**, so the data is **encrypted** with TLS.
- The recipient's mail client decrypts, Base64-decodes and renders the JPEG - regardless of OS or CPU.

Another: an **X.509 certificate** is defined in **ASN.1** and encoded with **DER**; you can inspect it with `openssl x509 -in cert.pem -text` or `openssl asn1parse`.

## Key points to remember

- Layer 6 = **translation, encryption, compression** (plus serialization and character sets).
- Abstract syntax (meaning, e.g. ASN.1) vs transfer syntax (encoding, e.g. BER/DER).
- Formats: JPEG, GIF, PNG, MPEG, MIDI, ASCII, EBCDIC, Unicode.
- Protocols: MIME, XDR (Sun RPC/NFS), ASN.1/BER (SNMP, X.509, LDAP), LPP (RFC 1085), TLS (debated).
- TCP/IP has no presentation layer - the application handles these tasks.
- Network byte order = big-endian.
- MIME + Base64 lets binary data travel over text-only protocols (Base64 increases size by about 33%).
- Modern equivalents: JSON, XML, Protocol Buffers, Avro, gzip/brotli `Content-Encoding` in HTTP.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
