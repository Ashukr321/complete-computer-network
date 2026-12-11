# Subnet Mask and Subnetting — Diagrams

## 1. Subnetting procedure

```mermaid
flowchart TD
    A["Start: network and requirement (subnets or hosts)"] --> B["Find bits to borrow: 2 to the n is at least subnets needed"]
    B --> C["New prefix = old prefix + n"]
    C --> D["Block size = 256 minus interesting mask octet"]
    D --> E["List network IDs in steps of block size"]
    E --> F["Broadcast = next network ID minus 1"]
    F --> G["Hosts = network ID + 1 to broadcast minus 1"]
```

## 2. 192.168.1.0/24 split into four /26 subnets

```mermaid
flowchart TD
    N["192.168.1.0/24 (254 hosts)"] --> S1["192.168.1.0/26 hosts .1-.62 bcast .63"]
    N --> S2["192.168.1.64/26 hosts .65-.126 bcast .127"]
    N --> S3["192.168.1.128/26 hosts .129-.190 bcast .191"]
    N --> S4["192.168.1.192/26 hosts .193-.254 bcast .255"]
```

## 3. Supernetting four /24s into a /22

```mermaid
flowchart LR
    A["192.168.0.0/24"] --> S["Summary route 192.168.0.0/22"]
    B["192.168.1.0/24"] --> S
    C["192.168.2.0/24"] --> S
    D["192.168.3.0/24"] --> S
    S --> R["Upstream router: 1 route instead of 4"]
```

## Bit-level view

```text
192.168.1.0/24 -> borrow 2 bits -> /26

            network (24 bits)          | subnet | host (6 bits)
11000000.10101000.00000001.            |   00   | 000000   -> .0   to .63
11000000.10101000.00000001.            |   01   | 000000   -> .64  to .127
11000000.10101000.00000001.            |   10   | 000000   -> .128 to .191
11000000.10101000.00000001.            |   11   | 000000   -> .192 to .255

Mask /26 = 11111111.11111111.11111111.11000000 = 255.255.255.192

Supernet: third octets 0..3
  0 = 000000|00
  1 = 000000|01
  2 = 000000|10
  3 = 000000|11
  common bits = 16 + 6 = 22 -> 192.168.0.0/22
```
