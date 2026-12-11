# Presentation Layer Protocols — Interview Questions & Answers

## Basic

### Q1. What is the role of the presentation layer?
Layer 6 of OSI ensures that data from the sender's application can be understood by the receiver's application. It handles data translation (format and encoding), encryption/decryption and compression/decompression. It is called the translator or syntax layer.

### Q2. What are the three main functions of the presentation layer?
1. **Translation** - converting between data formats/character sets (ASCII, EBCDIC, Unicode, byte order).
2. **Encryption/decryption** - confidentiality (e.g. TLS).
3. **Compression** - reducing data size (JPEG, MPEG).

### Q3. Name some presentation layer protocols and formats.
MIME, XDR, ASN.1 (with BER/DER), LPP, SSL/TLS (debated), JPEG, GIF, PNG, MPEG, MIDI, ASCII, EBCDIC, Unicode.

### Q4. What is MIME?
Multipurpose Internet Mail Extensions (RFC 2045-2049). It lets email carry non-ASCII text, attachments and multiple parts by adding headers like `Content-Type` and `Content-Transfer-Encoding` (Base64, quoted-printable). HTTP reuses MIME types (`Content-Type: application/json`).

### Q5. Does the TCP/IP model have a presentation layer?
No. TCP/IP has four layers (application, transport, internet, link). Presentation and session functions are absorbed into the application layer - applications use libraries for encoding, compression and TLS.

## Intermediate

### Q6. What is the difference between abstract syntax and transfer syntax?
**Abstract syntax** defines the structure and meaning of data independently of representation (e.g. an ASN.1 type `Age ::= INTEGER`). **Transfer syntax** defines the actual bit encoding on the wire (e.g. BER, DER, PER). The presentation layer negotiates a transfer syntax for each abstract syntax.

### Q7. What is ASN.1 and where is it used?
Abstract Syntax Notation One (ITU-T X.680) is a standard language for describing data structures. With encoding rules (BER, DER, PER, XER) it produces platform-independent byte streams. Used in SNMP (MIBs and PDUs), X.509 certificates (DER), LDAP, Kerberos, and 3G/4G/5G signalling (PER).

### Q8. What is XDR?
External Data Representation (RFC 4506), from Sun Microsystems. It defines a standard (big-endian, 4-byte aligned) encoding for integers, floats, strings and arrays. Sun RPC and NFS use it so heterogeneous machines can exchange data.

### Q9. At which layer does SSL/TLS operate?
It is debated. OSI-oriented textbooks put it at the presentation layer (encryption) or session layer (secure session). In reality it runs between TCP and the application, and in the TCP/IP model it is part of the application layer. A good answer mentions this nuance.

### Q10. Why is ASCII to EBCDIC translation needed?
IBM mainframes use EBCDIC while most other systems use ASCII/UTF-8; the same byte represents different characters (e.g. `A` is 0x41 in ASCII but 0xC1 in EBCDIC). When data moves between them (e.g. FTP in ASCII mode to a mainframe), a translation step is needed - a classic presentation layer function.

## Advanced

### Q11. Two systems exchange binary integers and the receiver reads 1 as 16,777,216. What happened and how do you fix it?
An **endianness mismatch**: a 32-bit 1 sent as little-endian `01 00 00 00` was interpreted as big-endian (0x01000000 = 16,777,216). Fix: agree on a transfer syntax - convert to **network byte order** (big-endian) with `htonl()` before sending and `ntohl()` after receiving, or use a serialization format (XDR, Protobuf, ASN.1) that defines byte order.

### Q12. An email attachment arrives corrupted on an old mail server. What presentation-layer issue could cause this?
The binary file was sent without proper **MIME encoding** over a 7-bit path, or with the wrong `Content-Transfer-Encoding`, so bytes above 127 or line-ending characters were altered. Fix: encode attachments in Base64 with correct `Content-Type` and boundaries. Similar issues arise with FTP ASCII mode transferring binary files (CR/LF translation) - use binary mode.

### Q13. Map modern web technologies to presentation layer functions.
| Function | Modern technology |
|---|---|
| Translation / serialization | JSON, XML, Protocol Buffers, Avro, MessagePack |
| Character encoding | UTF-8 (`charset=utf-8`) |
| Compression | HTTP `Content-Encoding: gzip, br` |
| Encryption | TLS (HTTPS) |
| Content description | MIME types in `Content-Type` |

### Q14. Why should you compress before you encrypt, and what is the risk of doing so?
Encrypted data looks random and does not compress, so compression must come first. However, compressing secrets together with attacker-controlled data leaks information through ciphertext length - the **CRIME** (TLS compression) and **BREACH** (HTTP compression) attacks recover cookies/tokens this way. That is why TLS 1.3 removed compression and why sensitive tokens should not be in compressed, reflected responses.

### Q15. What is LPP?
The **Lightweight Presentation Protocol** (RFC 1085) provides a streamlined subset of OSI presentation services over TCP/IP, allowing OSI application protocols (e.g. CMIP for network management, "CMOT") to run on TCP/IP networks without the full OSI stack.
