# SDN (Software-Defined Networking)

> Modern Networking & Web Infrastructure · Topic 3

## Definition

**Software-Defined Networking (SDN)** is an architecture that **separates the control plane** (the "brain" that decides where traffic should go) **from the data plane** (the hardware that actually forwards packets), and **centralizes control** in a software **SDN controller** that programs network devices through open APIs. The network becomes **programmable**, centrally managed and automatable.

## The three planes

| Plane | Role | Traditional location | SDN location |
|---|---|---|---|
| Management plane | Configuration, monitoring (SSH, SNMP, NETCONF) | Each device | Central apps / orchestrator |
| Control plane | Builds routing/forwarding decisions (OSPF, BGP, STP, ARP learning) | Distributed in every device's CPU | Centralized SDN controller |
| Data (forwarding) plane | Forwards packets based on tables (ASIC lookups) | Each device | Still each device (now "dumb" switches following controller rules) |

## How it works

1. **Topology discovery**: the controller connects to all switches (southbound API, e.g. OpenFlow over TCP 6653) and discovers links using LLDP packets it injects.
2. **Global view**: the controller builds a network-wide graph (topology, link states, hosts).
3. **Applications express intent** through the **northbound API** (usually REST): e.g. "isolate tenant A from tenant B", "send video traffic over path X".
4. **Controller computes** paths/policies and translates them into flow rules.
5. **Flow rules pushed** down via the southbound API into switch flow tables (proactive mode), or
6. **Reactive mode**: a switch receives a packet with no matching rule, sends a **Packet-In** to the controller; the controller decides and replies with **Flow-Mod** (install rule) and/or **Packet-Out**.
7. **Data plane forwards** subsequent packets at line rate using the installed rules - no controller involvement.
8. Switches report statistics and port-status events back; controller adapts (e.g. reroutes on link failure).

## Key concepts / types

### APIs

| API | Direction | Purpose | Examples |
|---|---|---|---|
| Northbound | Controller <-> applications | Apps request services / policies, read topology | REST APIs, intent-based APIs |
| Southbound | Controller <-> network devices | Program forwarding, collect stats | OpenFlow, NETCONF/YANG, P4Runtime, OVSDB, BGP-LS, PCEP, SNMP |
| East-westbound | Controller <-> controller | Sync state across controller cluster / domains | Clustering protocols (Raft in ONOS / OpenDaylight) |

### OpenFlow

- Standardized by the **Open Networking Foundation (ONF)**; first widely used version 1.0 (2009), later 1.3 (most deployed), up to 1.5.
- Uses TCP port **6653** (IANA-assigned; older implementations used 6633), usually with TLS.
- A switch has one or more **flow tables**. Each **flow entry** contains:

| Flow entry field | Meaning |
|---|---|
| Match fields | Ingress port, MAC src/dst, VLAN, EtherType, IP src/dst, protocol, TCP/UDP ports, etc. |
| Priority | Higher priority rule wins on overlap |
| Counters | Packets/bytes matched |
| Instructions / actions | Forward to port, flood, drop, modify field, push/pop VLAN, send to controller, go to next table |
| Timeouts | Idle timeout and hard timeout |
| Cookie | Opaque ID set by controller |

- Key messages: **Hello, Features-Request/Reply, Packet-In, Packet-Out, Flow-Mod, Port-Status, Stats-Request/Reply, Echo**.
- Table miss: default rule usually sends packet to the controller or drops it.

### Popular SDN controllers and platforms

| Controller / platform | Notes |
|---|---|
| OpenDaylight (ODL) | Linux Foundation, Java, modular |
| ONOS | Carrier-grade, distributed, used by service providers |
| Ryu, POX | Python, popular for learning and research |
| Cisco ACI (APIC) | Policy-based, uses OpFlex |
| VMware NSX | Overlay network virtualization (VXLAN/Geneve) |
| Open vSwitch (OVS) | Software switch supporting OpenFlow |

### SDN vs Traditional networking

| Aspect | Traditional | SDN |
|---|---|---|
| Control plane | Distributed in every device | Centralized in a controller |
| Configuration | Box-by-box via CLI | Centralized, programmatic, via APIs |
| Network view | Each device sees only its neighbours | Controller has global view |
| Vendor dependence | Proprietary OS + hardware tightly coupled | Open APIs, commodity (white-box) switches possible |
| Change speed | Slow, manual, error-prone | Fast, automated, consistent |
| Traffic engineering | Limited (protocol metrics, MPLS-TE) | Fine-grained, per-flow, application-aware |
| Innovation | Wait for vendor firmware | Write new controller apps |
| Failure mode | No single point of failure in control | Controller is critical - needs clustering |

### SD-WAN

**SD-WAN** applies SDN principles to the WAN. A central orchestrator manages edge devices at branches that build encrypted overlay tunnels (IPsec) across **multiple transports** (MPLS, broadband, LTE/5G) and steer traffic per application based on real-time link quality (latency, jitter, loss). Benefits: cheaper than pure MPLS, zero-touch provisioning, application-aware routing, direct cloud/SaaS breakout. Examples: Cisco Catalyst SD-WAN (Viptela), Fortinet, VMware VeloCloud.

### Related concepts

- **NFV (Network Functions Virtualization)**: running network functions (firewall, load balancer, router) as software VMs/containers on standard servers. Complementary to SDN.
- **Overlay SDN**: virtual networks built using tunnels (VXLAN UDP 4789, Geneve) on top of an existing IP underlay.
- **Intent-based networking**: declare desired outcome; system translates and verifies.

## Real-world example

**Google B4** is Google's private SDN WAN between data centers. Centralized traffic engineering pushes paths to OpenFlow-controlled switches, driving link utilization close to 100% compared to the 30-40% typical of traditional WANs. In data centers, cloud providers use SDN overlays so each tenant gets an isolated virtual network (VPC) created in seconds via API.

Learning lab: run `mininet` with a Ryu controller, then `ovs-ofctl dump-flows s1` to see flow entries installed by the controller.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Centralized management and global visibility | Controller is a single point of failure / attack target (needs HA cluster) |
| Programmability and automation (DevOps, CI/CD for network) | Scalability limits for reactive flow setup (Packet-In storms) |
| Faster provisioning, consistent policy | Controller-to-switch latency for new flows |
| Vendor neutrality, cheaper white-box hardware | Maturity, interoperability and skills gaps |
| Fine-grained traffic engineering, network slicing | Migration from legacy networks is complex |
| Easier network virtualization (multi-tenant clouds) | Security of northbound/southbound channels is critical |

## Key points to remember

- SDN = **decouple control plane from data plane + centralize control + programmability via open APIs**.
- Northbound API = controller to apps (REST). Southbound API = controller to switches (OpenFlow, NETCONF, P4Runtime).
- OpenFlow: ONF standard, TCP 6653, flow table with match / priority / counters / actions / timeouts.
- Packet-In (switch to controller), Flow-Mod (install rule), Packet-Out (send a packet).
- Proactive (pre-install rules) vs reactive (install on first packet) flow installation.
- Controllers: OpenDaylight, ONOS, Ryu. Software switch: Open vSwitch.
- SD-WAN = SDN ideas applied to WAN with multiple transports and application-aware routing.
- NFV virtualizes functions; SDN virtualizes control. They complement each other.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
