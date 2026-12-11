# ARP vs RARP — Interview Questions & Answers

## Basic

### Q1. What is ARP?
Address Resolution Protocol (RFC 826) maps a known IPv4 address to a MAC address on the local network so the sender can build an Ethernet frame.

### Q2. Is the ARP request broadcast or unicast? The reply?
Request is broadcast (`FF:FF:FF:FF:FF:FF`) because the sender doesn't know the target's MAC. Reply is unicast to the requester because its MAC is now known.

### Q3. What is the ARP cache and how do you view it?
A table of recently resolved IP-to-MAC mappings so the host doesn't ARP for every packet. View with `arp -a` (Windows), `ip neigh` (Linux), `show ip arp` (Cisco).

### Q4. What is RARP?
Reverse ARP (RFC 903): a host knowing its MAC asks a RARP server for its IP. It was used by diskless workstations and is obsolete.

### Q5. Why was RARP replaced by BOOTP/DHCP?
RARP works only at Layer 2 so it can't cross routers, returns only an IP (no mask, gateway, DNS), and needs a manual table. BOOTP/DHCP run over UDP, work through relay agents and provide full configuration.

## Intermediate

### Q6. A host wants to send to a server in another network. Whose MAC does it ARP for?
The default gateway's. The destination IP stays the remote server's, but the frame's destination MAC is the gateway router. Each router hop rewrites the MAC addresses.

### Q7. What is gratuitous ARP?
An unsolicited ARP for the host's own IP. Uses: detecting IP conflicts (if someone answers), updating other hosts' caches after a MAC change, and failover in HSRP/VRRP, clusters and VM migrations.

### Q8. What is proxy ARP?
A router replies to an ARP request for an IP on another network with its own MAC, then forwards the traffic. It helps hosts with a missing/wrong gateway or mask, but hides misconfiguration and increases ARP traffic, so it is often disabled.

### Q9. At which layer does ARP operate?
It is encapsulated directly in Ethernet (EtherType 0x0806), not in IP, and maps L3 to L2 addresses. It is commonly described as a Layer 2/2.5 protocol (link layer in the TCP/IP model).

### Q10. What replaces ARP in IPv6?
Neighbor Discovery Protocol (NDP, RFC 4861) using ICMPv6 Neighbor Solicitation (to a solicited-node multicast address, not broadcast) and Neighbor Advertisement. It also handles router discovery and duplicate address detection.

## Advanced

### Q11. Explain ARP spoofing and how to prevent it.
Attacker sends forged ARP replies associating its MAC with the gateway's IP (and the victim's IP to the gateway), so traffic passes through it (MITM) or is dropped (DoS). Prevention: Dynamic ARP Inspection using DHCP snooping bindings, static ARP for critical hosts, port security, 802.1X, and end-to-end encryption.

### Q12. Two PCs report "IP address conflict". How does the OS detect it and how do you find the culprit?
The OS sends an ARP probe/gratuitous ARP for its IP at startup or DHCP bind; a reply from another MAC means a conflict. Find the other MAC with `arp -a` or Wireshark, then trace it via the switch `show mac address-table address <mac>` to the port. Fix static configs or DHCP exclusions.

### Q13. After a server failover to a standby with a different MAC, clients can't reach the VIP for a few minutes. Why?
Clients and the router still have the old MAC cached. The new active node should send a gratuitous ARP for the VIP to update caches. If it doesn't (or it's blocked), traffic goes to the dead MAC until entries expire (Cisco default 4 hours). Fix: enable GARP, or use virtual MACs (VRRP/HSRP).

### Q14. Why can a large flat Layer 2 network suffer from ARP?
Every ARP request is broadcast to all hosts, so thousands of hosts generate a lot of broadcast traffic, CPU interrupts, and big ARP/MAC tables. Solution: segment into VLANs/subnets, use L3 at the access layer, or ARP suppression in VXLAN-EVPN fabrics.

### Q15. Ping to a host on the same subnet fails, and `arp -a` shows the entry as "incomplete". What does it mean?
The host sent ARP requests but never got a reply: the target is down, on a different VLAN, blocked by a firewall/port security, or the subnet mask is wrong. It's a Layer 2 reachability problem, not routing.
