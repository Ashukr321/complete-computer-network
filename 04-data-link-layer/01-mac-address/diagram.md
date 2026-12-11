# MAC Address — Diagrams

## 1. MAC address structure

```text
        Byte 1     Byte 2     Byte 3     Byte 4     Byte 5     Byte 6
      +----------+----------+----------+----------+----------+----------+
      |    00    |    1A    |    2B    |    3C    |    4D    |    5E    |
      +----------+----------+----------+----------+----------+----------+
      |<------------ OUI (24 bits) --->|<------ NIC specific (24) ---->|
      |        assigned by IEEE        |    assigned by manufacturer    |

  First byte in bits (b7 ... b0):
      +----+----+----+----+----+----+-----+-----+
      | b7 | b6 | b5 | b4 | b3 | b2 | U/L | I/G |
      +----+----+----+----+----+----+-----+-----+
                                      |     +-- 0 = unicast, 1 = multicast
                                      +-------- 0 = universal (UAA), 1 = local (LAA)

  FF:FF:FF:FF:FF:FF          broadcast
  01:00:5E:xx:xx:xx          IPv4 multicast
  33:33:xx:xx:xx:xx          IPv6 multicast
  x2/x6/xA/xE:...            locally administered (e.g. random Wi-Fi MAC)
```

## 2. MAC vs IP across router hops

```mermaid
flowchart LR
    A["Host A, IP 10.0.1.10, MAC AA"] -->|"Frame 1: src MAC AA, dst MAC R1, IP 10.0.1.10 to 10.0.2.20"| R["Router, MAC R1 and R2"]
    R -->|"Frame 2: src MAC R2, dst MAC BB, IP 10.0.1.10 to 10.0.2.20"| B["Host B, IP 10.0.2.20, MAC BB"]
```
MAC addresses change on every hop; source and destination IP addresses stay the same.

## 3. Switch MAC learning

```mermaid
sequenceDiagram
    participant A as HostA_MAC_AA
    participant SW as Switch
    participant B as HostB_MAC_BB
    participant C as HostC_MAC_CC
    A->>SW: Frame src AA dst BB on port 1
    Note over SW: Learn AA on port 1, BB unknown
    SW->>B: Flood to port 2
    SW->>C: Flood to port 3
    B->>SW: Reply src BB dst AA on port 2
    Note over SW: Learn BB on port 2, AA known
    SW->>A: Forward only to port 1
```
Switches learn from source MACs and forward based on destination MACs.

## 4. Ethernet II frame

```text
+----------+---------+---------+-----------+-----------------+--------+
| Preamble | Dst MAC | Src MAC | EtherType | Payload         |  FCS   |
| + SFD 8B |   6 B   |   6 B   |    2 B    | 46 - 1500 B     |  4 B   |
+----------+---------+---------+-----------+-----------------+--------+
 EtherType: 0x0800 IPv4, 0x86DD IPv6, 0x0806 ARP, 0x8100 802.1Q VLAN tag
```
