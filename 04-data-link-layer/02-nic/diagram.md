# NIC (Network Interface Card) — Diagrams

## 1. Transmit and receive data path

```mermaid
flowchart LR
    A["Application"] --> B["OS TCP/IP stack"]
    B --> C["NIC driver"]
    C --> D["Tx ring buffer in RAM"]
    D -- "DMA over PCIe" --> E["NIC MAC: framing, FCS, offloads"]
    E --> F["PHY: encode to signal"]
    F --> G["Cable, fibre or radio"]
    G --> H["Remote PHY"]
    H --> I["Remote MAC: FCS check, MAC filter"]
    I -- "DMA plus interrupt" --> J["Rx ring buffer, driver, stack"]
```

The driver and NIC share descriptor rings; DMA moves data without CPU copies.

## 2. Receive-side frame filtering

```mermaid
flowchart TD
    A["Frame arrives"] --> B{"FCS valid?"}
    B -- "No" --> X["Drop, count CRC error"]
    B -- "Yes" --> C{"Promiscuous mode?"}
    C -- "Yes" --> P["Pass to OS"]
    C -- "No" --> D{"Dest MAC is own, broadcast or joined multicast?"}
    D -- "Yes" --> P
    D -- "No" --> Y["Drop silently"]
```

Promiscuous mode bypasses only the address filter, not the CRC check.

## 3. NIC bonding (active-backup and LACP)

```mermaid
flowchart LR
    S["Server bond0"] --> N1["eth0 25G"]
    S --> N2["eth1 25G"]
    N1 --> SW1["ToR switch A"]
    N2 --> SW2["ToR switch B"]
    SW1 --- SW2
```

Two physical NICs appear as one logical interface; if one link fails traffic moves to the other.

## Where the NIC sits in the OSI model

```text
+---------------------------+
| 7-5 Application ... OS    |
| 4   Transport (TCP/UDP)   |   handled by OS (TSO/checksum may offload to NIC)
| 3   Network (IP)          |
+===========================+
| 2   Data Link  - MAC      |  <-- NIC: framing, MAC address, FCS, filtering
| 1   Physical   - PHY      |  <-- NIC: line coding, connector, transceiver
+---------------------------+

MAC address: 48 bits
+------------------------+------------------------+
|  OUI (vendor, 24 bits) | NIC-specific (24 bits) |
+------------------------+------------------------+
 e.g. 3C-52-82 : 1A-2B-3C   (LSB of first byte 1 = multicast, next bit = locally administered)
```
