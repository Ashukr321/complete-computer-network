# NIC (Network Interface Card) — Interview Questions & Answers

## Basic

### Q1. What is a NIC?
Hardware (card or integrated chip) that connects a host to a network. It converts data between the computer's bus and the network medium and has a unique 48-bit MAC address. Also called a network adapter or LAN card.

### Q2. At which OSI layers does a NIC operate?
Layer 1 (physical: signals, connectors, encoding) and Layer 2 (data link: framing, MAC addressing, error detection). Offloads can touch Layers 3 and 4, but the NIC is classified as an L1/L2 device.

### Q3. What is a MAC address?
A 48-bit hardware address written as 6 hex octets, e.g. `00-1A-2B-3C-4D-5E`. The first 24 bits are the vendor's OUI, the last 24 identify the interface. It is used for delivery within a LAN; ARP maps IP to MAC.

### Q4. Name the main types of NIC.
Wired Ethernet, wireless (Wi-Fi), fibre (SFP/QSFP), USB adapters, virtual NICs for VMs, and SmartNICs/DPUs with on-board processors.

### Q5. How do you find your MAC address and link speed?
Windows: `ipconfig /all` (Physical Address), `Get-NetAdapter` (LinkSpeed). Linux: `ip link` for MAC, `ethtool eth0` for speed and duplex. macOS: `ifconfig en0`.

## Intermediate

### Q6. What is the difference between half-duplex and full-duplex on a NIC?
Half-duplex can send or receive at one time and uses CSMA/CD to handle collisions (hubs). Full-duplex sends and receives simultaneously on separate pairs/channels, with no collisions (switches). A duplex mismatch causes late collisions, CRC errors and drastically reduced throughput.

### Q7. What is promiscuous mode and when is it used?
The NIC passes all received frames to the OS, not just those addressed to it. Used for packet capture (Wireshark, tcpdump), IDS and software bridges. On a switch you still only see your own traffic plus broadcasts/floods unless a SPAN port or tap is used.

### Q8. What are NIC offloads?
- **Checksum offload**: NIC calculates IP/TCP/UDP checksums.
- **TSO/LSO**: OS hands large buffers; NIC splits into MSS-sized segments.
- **LRO/GRO**: merge received segments to reduce per-packet overhead.
- **RSS**: hash flows to multiple Rx queues/CPU cores.
- **VLAN tag insert/strip**.
They save CPU, but can confuse captures (e.g. checksum errors seen in Wireshark on outgoing packets).

### Q9. What is NIC teaming / bonding?
Grouping multiple NICs into one logical interface for failover and/or more aggregate bandwidth. Linux modes include active-backup (mode 1) and 802.3ad LACP (mode 4). A single flow typically uses one member link because of hashing.

### Q10. What is a virtual NIC?
A software interface presented to a VM or container (e.g. virtio-net, vmxnet3, veth pairs) connected to a virtual switch on the host. SR-IOV improves performance by exposing hardware virtual functions of the physical NIC directly to VMs.

## Advanced

### Q11. A server's NIC shows 100 Mbps half-duplex on a gigabit switch and transfers are slow. How do you troubleshoot?
Run `ethtool eth0` (or check adapter properties). Causes: bad or Cat5 cable with broken pairs (gigabit needs all 4 pairs), auto-negotiation disabled on one side, faulty port. Fix: replace cable, set both sides to auto-negotiate (or both hard-set identically), check switch port counters for CRC/late collisions.

### Q12. Under high traffic you see Rx drops on a NIC. What can you do?
Check `ethtool -S` for `rx_missed`/`rx_no_buffer`. Increase ring buffer size (`ethtool -G`), enable/tune interrupt coalescing (`ethtool -C`), spread load with RSS/RPS and IRQ affinity across cores, enable GRO, and ensure the application reads sockets fast enough. Upgrade link speed or add NICs if saturated.

### Q13. What is a SmartNIC/DPU and why do cloud providers use them?
A NIC with its own CPU cores/FPGA/ASIC that runs infrastructure functions: virtual switching (OVS), overlay encapsulation (VXLAN), encryption, storage (NVMe-oF), firewalling. Examples: AWS Nitro, NVIDIA BlueField. Benefits: frees host CPU for tenants and isolates the control plane from customer workloads.

### Q14. Can a MAC address be trusted for security?
No. MAC addresses can be changed in software (spoofing), and modern OSes randomize MACs on Wi-Fi for privacy. Use 802.1X port authentication, port security on switches, DHCP snooping and dynamic ARP inspection rather than MAC-based trust.

### Q15. Wireshark shows "bad checksum" on outgoing packets but the peer receives them fine. Why?
Checksum offload: the capture point is before the NIC computes the checksum, so the OS buffer still has a placeholder. It is harmless; disable checksum validation in Wireshark or turn off offload temporarily (`ethtool -K eth0 tx off`) when troubleshooting.
