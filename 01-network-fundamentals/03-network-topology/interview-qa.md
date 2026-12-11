# Network Topology — Interview Questions & Answers

## Basic

### Q1. What is network topology?
The arrangement of nodes and links in a network. Physical topology is the actual cabling layout; logical topology is the path data takes between nodes.

### Q2. Name the common physical topologies.
Bus, star, ring, mesh (full/partial), tree (hierarchical), and hybrid.

### Q3. Which topology is most widely used in LANs and why?
Star. It is easy to install, add nodes and troubleshoot; a single cable failure affects only one node. Modern Ethernet switches and Wi-Fi APs are natural star centres.

### Q4. How many links are needed in a full mesh of n nodes?
n(n-1)/2 links, and each node needs n-1 ports. Example: 6 nodes need 15 links.

### Q5. What is the main disadvantage of bus topology?
The backbone is a single point of failure, all nodes share bandwidth so collisions increase with load, and faults are hard to locate. It also needs terminators at both ends.

## Intermediate

### Q6. Difference between physical and logical topology? Give an example.
Physical is how devices are wired; logical is how data flows. Example: Ethernet via a hub is a physical star but a logical bus (every frame is broadcast to all). Token Ring via a MAU is a physical star but logical ring.

### Q7. How does token passing work in a ring?
A special frame (token) circulates. A node may transmit only when it holds the token; it attaches data, the frame travels round the ring, the destination copies it, and the sender removes it and releases a new token. This avoids collisions and gives deterministic access.

### Q8. Compare star and mesh.
| Feature | Star | Full mesh |
|---|---|---|
| Links | n | n(n-1)/2 |
| Cost | Moderate | High |
| SPOF | Central device | None |
| Redundancy | None | High |
| Use | LANs | WAN core, critical systems |

### Q9. What is a tree topology and where is it used?
A hierarchy of star networks with a root (core) at the top, branching through distribution to access devices. Used in enterprise/campus networks (three-tier design). Failure of an upper-layer device isolates everything beneath it.

### Q10. What is a dual ring and why is it used?
Two counter-rotating rings (e.g., FDDI, SONET). If a link or node fails, the stations next to the fault wrap traffic onto the second ring, keeping the network running.

## Advanced

### Q11. You need a highly available data center network. Which topology?
A partial mesh in a spine-leaf (Clos) design: every leaf connects to every spine, giving multiple equal-cost paths (ECMP), predictable latency (two hops leaf-spine-leaf), and no single point of failure. Full mesh among all servers would be too costly.

### Q12. In a star LAN all users lost connectivity at once. What do you suspect?
The central switch (power, failure, uplink, or a broadcast storm from a loop). Check switch power/LEDs, console/logs, STP status, and uplink to the router. A redundant switch or stacking mitigates this SPOF.

### Q13. Why did star replace bus for Ethernet?
Star with twisted pair (10BASE-T onwards) isolated cable faults, simplified troubleshooting and moves/adds, and later allowed switches to give each node a dedicated full-duplex link with no collisions. Bus coax was fragile and shared.

### Q14. A company has 5 branches and wants each branch directly linked to every other. How many WAN links? What alternative?
5 x 4 / 2 = 10 links, each branch router needing 4 WAN interfaces. Alternative: hub-and-spoke (star) via HQ, or partial mesh / SD-WAN over internet VPN, trading some redundancy for lower cost.
