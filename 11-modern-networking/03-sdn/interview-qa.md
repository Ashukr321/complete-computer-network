# SDN (Software-Defined Networking) — Interview Questions & Answers

## Basic

### Q1. What is SDN?
SDN is a network architecture that separates the control plane from the data plane and centralizes control in a software controller, which programs network devices through open APIs. It makes the network programmable and centrally manageable.

### Q2. What are the control plane and data plane?
- **Control plane**: decides how traffic should be forwarded - runs routing protocols, builds routing/MAC tables.
- **Data plane**: actually forwards packets using those tables, in hardware at line rate.
- (Management plane: configuration and monitoring.)

### Q3. What are northbound and southbound APIs?
- **Northbound**: between controller and applications/orchestrators (typically REST), used to express policies and read network state.
- **Southbound**: between controller and network devices (OpenFlow, NETCONF, P4Runtime, OVSDB), used to program forwarding.

### Q4. What is OpenFlow?
An ONF-standardized southbound protocol that lets a controller install, modify and delete flow entries in switch flow tables. It runs over TCP port 6653 (optionally TLS). Each flow entry has match fields, priority, counters, actions/instructions and timeouts.

### Q5. Name some SDN controllers.
OpenDaylight, ONOS, Ryu, POX, Floodlight (open source); Cisco APIC (ACI), VMware NSX Manager, Juniper Contrail/Tungsten Fabric (commercial or vendor-backed).

## Intermediate

### Q6. Compare SDN with traditional networking.
| | Traditional | SDN |
|---|---|---|
| Control | Distributed per device | Centralized controller |
| Config | CLI, box by box | API-driven, automated |
| View | Local | Global |
| Hardware | Vendor-locked | Open / white-box possible |
| Agility | Slow change | Fast, programmable |

### Q7. Explain proactive vs reactive flow installation.
- **Reactive**: switch sends unknown packets to the controller (Packet-In), controller installs a rule (Flow-Mod). Flexible but adds first-packet latency and load on the controller.
- **Proactive**: controller pre-installs rules before traffic arrives. No first-packet delay, survives controller outage better, but needs more table space and planning.
Most production deployments are proactive or hybrid.

### Q8. What is the difference between SDN and NFV?
SDN separates and centralizes **control** of forwarding. NFV moves **network functions** (firewalls, load balancers, routers) from dedicated appliances into software on commodity servers. They are complementary: SDN can steer traffic through chains of NFV functions (service chaining).

### Q9. What is SD-WAN and how does it relate to SDN?
SD-WAN applies SDN principles to the wide-area network: a central controller/orchestrator manages branch edge devices that create encrypted overlays over multiple links (MPLS, broadband, LTE) and choose the best link per application based on measured latency, jitter and loss. It reduces cost and simplifies branch provisioning.

### Q10. How does an SDN controller discover the network topology?
It learns switches when they connect (Hello, Features-Reply with ports). It then sends LLDP frames out of every switch port via Packet-Out; when a neighbouring switch receives one, it sends it back as Packet-In, revealing a link between the two ports. Hosts are learned from ARP/IP packets arriving as Packet-In.

## Advanced

### Q11. The SDN controller is a single point of failure. How do you design around it?
- Run a **controller cluster** (e.g. 3 or 5 nodes) with state replication via consensus (Raft) and leader election.
- Switches connect to multiple controllers (OpenFlow roles: master, slave/equal).
- Use **proactive** rules so existing flows keep working if the controller is unreachable (fail-secure mode), or fail-standalone fallback to normal L2 learning.
- Out-of-band management network for controller-to-switch traffic.

### Q12. What security risks does SDN introduce?
- Compromise of the controller gives control over the whole network.
- Unauthenticated southbound channel lets attackers inject flow rules - use TLS and mutual auth.
- Packet-In flooding (DoS) of the controller by sending many new flows - rate-limit Packet-In.
- Malicious or buggy northbound apps - use RBAC and app isolation.
- Flow table exhaustion on switches.

### Q13. How would SDN help with traffic engineering compared to OSPF?
OSPF uses shortest-path by cost; all traffic to a destination follows the same path and links can be congested while others are idle (ECMP helps only for equal-cost paths). An SDN controller with a global view and real-time link statistics can place flows on specific paths, split traffic unevenly, reserve capacity for priorities, and reroute instantly - as Google B4 does to reach near 100% WAN utilization.

### Q14. A new flow in an OpenFlow network experiences high latency on the first packet but later packets are fine. Why, and how do you fix it?
Reactive mode: the first packet hits a table miss, goes to the controller (Packet-In), waits for path computation and Flow-Mod. Fixes: pre-install proactive rules for known traffic, use wildcard/aggregate rules, place controllers close to switches, increase idle timeouts so flows are not evicted and re-learned.

### Q15. What is P4 and how does it differ from OpenFlow?
OpenFlow works with a fixed set of protocol header fields known to the switch. **P4** is a language to program the data plane parser and match-action pipeline itself, so you can define new headers and processing on programmable ASICs (e.g. Intel Tofino). P4Runtime is the control API used to populate tables of a P4 program. P4 is "protocol-independent"; OpenFlow is not.
