# IGMP (Internet Group Management Protocol)

> Network Layer (OSI Layer 3) · Topic 10

## Definition

**IGMP** is an IPv4 Network-layer protocol that hosts and adjacent routers use to manage **multicast group membership** on a local network. A host uses IGMP to tell its local router "I want to receive traffic for group 239.1.1.1"; the router uses IGMP queries to find out which groups still have listeners on each interface. IGMP runs directly over IP with **protocol number 2**, TTL = 1 (link-local only). Versions: **IGMPv1 (RFC 1112)**, **IGMPv2 (RFC 2236)**, **IGMPv3 (RFC 3376)**. The IPv6 equivalent is **MLD** (Multicast Listener Discovery), part of ICMPv6.

## How it works

### Multicast basics

- **Unicast** = one-to-one, **broadcast** = one-to-all on a subnet, **multicast** = one-to-many to only interested receivers (the sender transmits once, the network replicates).
- Multicast addresses are **Class D: 224.0.0.0/4** (224.0.0.0 – 239.255.255.255).

| Range | Use |
|---|---|
| 224.0.0.0/24 | Link-local control, never forwarded (224.0.0.1 all hosts, 224.0.0.2 all routers, 224.0.0.5/6 OSPF, 224.0.0.22 IGMPv3 reports) |
| 224.0.1.0 – 238.255.255.255 | Globally scoped (e.g. 224.0.1.1 NTP) |
| 232.0.0.0/8 | Source-Specific Multicast (SSM) |
| 239.0.0.0/8 | Administratively scoped (private, like RFC 1918) |

- Multicast IP maps to MAC **01:00:5E + low 23 bits** of the IP (32:1 overlap because 5 bits are lost).

### IGMP operation

1. A host app joins a group (e.g. IPTV channel 239.1.1.1) → host sends an unsolicited **Membership Report** (join).
2. The **querier** router (lowest IP among routers on the segment, v2+) periodically sends a **General Query** to 224.0.0.1 (default every **125 s**).
3. Hosts that are still interested reply with Membership Reports after a random delay (max response time, default 10 s). In v1/v2, if one host hears another's report for the same group it suppresses its own.
4. The router keeps forwarding the group onto that interface while at least one member exists. It uses **PIM** to pull the stream from the multicast source/RP.
5. When a host leaves: v1 just stops responding (router times out after ~260 s); v2 sends a **Leave Group** to 224.0.0.2, the router sends a **Group-Specific Query**, and if nobody answers it prunes the group quickly.

## Key concepts / types

### IGMP versions

| Feature | IGMPv1 (RFC 1112) | IGMPv2 (RFC 2236) | IGMPv3 (RFC 3376) |
|---|---|---|---|
| Join | Membership Report | Membership Report (type 0x16) | Membership Report v3 (type 0x22) sent to 224.0.0.22 |
| Leave | Silent timeout | Explicit **Leave Group** (0x17) to 224.0.0.2 | State-change report (BLOCK / TO_EXCLUDE) |
| Query | General only | General + Group-Specific | General + Group-Specific + **Group-and-Source-Specific** |
| Max response time in query | Fixed 10 s | Configurable | Configurable (encoded) |
| Querier election | Relies on routing protocol | Lowest IP wins | Lowest IP wins |
| Source filtering | No | No | **Yes**: INCLUDE / EXCLUDE source lists → enables **SSM** (S,G) |
| Report suppression | Yes | Yes | No (reports go to routers only) |

### IGMPv2 message format

```text
 0                   1                   2                   3
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5 6 7 8 9 0 1
+---------------+---------------+-------------------------------+
|     Type      | Max Resp Time |           Checksum            |
+---------------+---------------+-------------------------------+
|                         Group Address                         |
+---------------------------------------------------------------+
Type: 0x11 Membership Query, 0x16 v2 Membership Report,
      0x17 Leave Group, 0x12 v1 Membership Report
Carried in IP with Protocol = 2, TTL = 1, Router Alert option
```

### Message types

| Message | Sent by | Destination |
|---|---|---|
| General Query | Querier router | 224.0.0.1 (all hosts) |
| Group-Specific Query | Router | The group address |
| Group-and-Source-Specific Query (v3) | Router | The group address |
| Membership Report v1/v2 | Host | The group address |
| Membership Report v3 | Host | 224.0.0.22 |
| Leave Group (v2) | Host | 224.0.0.2 (all routers) |

### IGMP snooping (switches)

- By default a Layer 2 switch **floods** multicast frames to all ports in the VLAN like broadcast.
- With **IGMP snooping**, the switch listens to IGMP joins/leaves passing through it and builds a table of which ports want which groups, forwarding multicast only to those ports (and to router/mrouter ports).
- Needs a querier on the VLAN (a router or an **IGMP snooping querier** on the switch) or the table ages out.
- Fast-leave/immediate-leave removes a port as soon as a v2 leave arrives (only safe with one host per port).

### Multicast routing (beyond the LAN)

IGMP works only between hosts and the first-hop router. Routers use **PIM (Protocol Independent Multicast)** to build distribution trees:
- **PIM-DM** (dense mode): flood and prune.
- **PIM-SM** (sparse mode, RFC 7761): explicit join toward a **Rendezvous Point (RP)**, shared tree (*,G), can switch to shortest-path tree (S,G).
- **PIM-SSM**: with IGMPv3, receivers join (S,G) directly; no RP needed.
- RPF (Reverse Path Forwarding) check prevents loops.

### MLD for IPv6

| | IPv4 | IPv6 |
|---|---|---|
| Protocol | IGMP (protocol 2) | MLD, part of ICMPv6 (next header 58) |
| Versions | IGMPv2 ≈ | MLDv1 (RFC 2710) |
| | IGMPv3 ≈ | MLDv2 (RFC 3810) |
| Multicast range | 224.0.0.0/4 | ff00::/8 |
| Switch feature | IGMP snooping | MLD snooping |

## Real-world example

ISP **IPTV**: each TV channel is a multicast group (e.g. 239.10.10.5). When you switch channels, the set-top box sends an IGMP Leave for the old channel and a Report (join) for the new one. The DSLAM/switch with IGMP snooping forwards only that channel to your port, while the ISP's routers use PIM to deliver each channel only to the areas that are watching it. Financial market data feeds and some enterprise imaging (Windows Deployment Services multicast) work the same way.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Sender sends once; bandwidth scales with links, not receivers | Uses UDP: no reliability or congestion control |
| Routers/switches forward only where listeners exist | Multicast routing (PIM, RP) is complex to operate |
| Fast leave in v2/v3 saves bandwidth on channel change | Rarely routed across the public Internet |
| v3 source filtering improves security (SSM) | Without snooping, multicast floods the VLAN |

## Key points to remember

- IGMP = host-to-local-router group membership for IPv4; IP protocol 2, TTL 1.
- Multicast range 224.0.0.0/4; 224.0.0.0/24 link-local; 239/8 private; 232/8 SSM.
- MAC mapping: 01:00:5E + low 23 bits of group IP.
- v1: join + query, leave by timeout. v2: Leave Group, group-specific query, querier election (lowest IP). v3: source filtering INCLUDE/EXCLUDE, reports to 224.0.0.22, enables SSM.
- General query every 125 s to 224.0.0.1; leave to 224.0.0.2.
- IGMP snooping stops switches flooding multicast; needs a querier.
- PIM (DM, SM with RP, SSM) routes multicast between routers.
- IPv6 uses MLD (MLDv1 ≈ IGMPv2, MLDv2 ≈ IGMPv3) via ICMPv6.
- References: [RFC 2236](https://www.rfc-editor.org/rfc/rfc2236), [RFC 3376](https://www.rfc-editor.org/rfc/rfc3376), [Wikipedia – IGMP](https://en.wikipedia.org/wiki/Internet_Group_Management_Protocol).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
