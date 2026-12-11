# Switch vs Bridge — Interview Questions & Answers

## Basic

### Q1. What is a bridge?
A Layer 2 device that connects two (or a few) LAN segments and forwards or filters frames based on MAC addresses. It divides a network into separate collision domains while keeping one broadcast domain. Classic bridges were software-based and used store-and-forward.

### Q2. What is a switch and how is it different from a bridge?
A switch is a multiport bridge implemented in hardware (ASICs). Differences: many more ports, wire-speed forwarding, full-duplex per port (each port its own collision domain), multiple switching methods, and advanced features like VLANs, QoS, port security and PoE.

### Q3. At which OSI layer do bridges and switches operate?
Layer 2 (Data Link). They use MAC addresses. Layer 3 switches also perform IP routing in hardware.

### Q4. What is a MAC address table (CAM table)?
A table mapping MAC addresses to switch ports (and VLAN), built by learning source MACs of incoming frames. Entries age out after inactivity (default 300 s). Cisco: `show mac address-table`.

### Q5. What do learning, flooding, filtering and forwarding mean?
- **Learning**: record source MAC -> ingress port.
- **Flooding**: send frames with unknown/broadcast destinations out all ports except ingress.
- **Filtering**: drop a frame whose destination is on the same port it arrived on.
- **Forwarding**: send the frame out only the port where the destination MAC is known.

## Intermediate

### Q6. Compare store-and-forward, cut-through and fragment-free switching.
| Method | Reads | Latency | Error check |
|---|---|---|---|
| Store-and-forward | Whole frame | Highest | Yes (FCS) |
| Cut-through | Destination MAC (first 6 B) | Lowest | No |
| Fragment-free | First 64 bytes | Medium | Filters runts/collision fragments |
Store-and-forward is required when ingress and egress speeds differ.

### Q7. What is the difference between a collision domain and a broadcast domain?
A collision domain is a segment where simultaneous transmissions collide (half-duplex shared media). A broadcast domain is the set of devices reached by a Layer 2 broadcast. Switches/bridges split collision domains; routers and VLANs split broadcast domains.

### Q8. How many collision and broadcast domains: a router with two interfaces, one to a 24-port switch (10 PCs) and one to a hub (5 PCs)?
- Collision domains: switch side - 10 PC ports + 1 uplink to router = 11; hub side - 1 (hub and router interface share it). Total **12**.
- Broadcast domains: **2** (one per router interface, assuming one VLAN).

### Q9. Why is STP needed?
Redundant links between switches create Layer 2 loops. Ethernet has no TTL, so broadcasts circulate forever (broadcast storm), MAC tables flap, and frames are duplicated. STP (802.1D) elects a root bridge, chooses root and designated ports, and blocks the redundant ports, creating a loop-free tree while keeping backup links.

### Q10. How is the STP root bridge elected?
The switch with the lowest **Bridge ID** wins. Bridge ID = priority (default 32768, configurable in steps of 4096) + MAC address. If priorities tie, the lowest MAC wins. Best practice: manually set the core switch priority lower (e.g. `spanning-tree vlan 1 root primary`).

## Advanced

### Q11. Users on a switch suddenly see all traffic of other users and performance drops. What could be happening?
Likely a **MAC flooding (CAM table overflow) attack** - an attacker sends frames with thousands of fake source MACs, filling the MAC table so the switch floods all unknown unicast like a hub, allowing sniffing. Mitigation: **port security** (limit MACs per port, sticky MACs, shutdown on violation), 802.1X, monitoring MAC table size. Also check for a loop (broadcast storm) or a failed STP.

### Q12. The network suddenly becomes unusable, switch CPU at 100%, and all LEDs blink rapidly after someone connected a cable between two wall ports. Explain and fix.
A **Layer 2 loop** caused a broadcast storm, probably because STP was disabled or PortFast was enabled without BPDU Guard on access ports. Fix: remove the loop, enable STP/RSTP everywhere, use **BPDU Guard** on access ports, **storm control** to rate-limit broadcasts, and **loop guard/root guard** on uplinks.

### Q13. When would you still use a bridge today?
- **Linux software bridges** (`br0`, `docker0`) connecting VMs/containers to a host network.
- **Wireless bridges** linking two buildings over point-to-point Wi-Fi.
- Bridging different media (e.g. Wi-Fi to Ethernet).
- Transparent firewalls running in bridge mode.

### Q14. Why does a cut-through switch fall back to store-and-forward when moving traffic from a 1 Gbps port to a 10 Gbps port?
Cut-through would start sending at 10 Gbps while the rest of the frame is still arriving at 1 Gbps - the egress would run out of data (underrun). Also when going from fast to slow ports the frame must be buffered. Therefore speed-mismatched forwarding always uses store-and-forward.

### Q15. How would you design a loop-free yet redundant Layer 2 access network?
- Dual uplinks from access to two distribution switches.
- Run **RSTP or MSTP** with the root bridge on distribution switch 1 (secondary root on switch 2), aligned with the HSRP/VRRP active gateway.
- Use **link aggregation (LACP 802.3ad)** to bundle parallel links into one logical link (no STP blocking).
- Edge ports with PortFast + BPDU Guard, storm control, port security.
- Or avoid L2 loops entirely with a routed access / leaf-spine L3 design.
