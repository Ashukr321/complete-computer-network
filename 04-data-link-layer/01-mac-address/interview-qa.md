# MAC Address — Interview Questions & Answers

## Basic

### Q1. What is a MAC address?
A 48-bit Layer 2 hardware address that uniquely identifies a network interface on a local segment. It is used by Ethernet/Wi-Fi to deliver frames, written as 12 hex digits like `00:1A:2B:3C:4D:5E`.

### Q2. What is the OUI?
The first 24 bits (3 bytes) of a MAC, the Organizationally Unique Identifier, assigned by the IEEE to a manufacturer. The last 24 bits are assigned by the vendor per interface.

### Q3. What is the broadcast MAC address?
`FF:FF:FF:FF:FF:FF` (all 48 bits set). Frames sent to it are delivered to every device in the broadcast domain (VLAN), e.g. ARP requests.

### Q4. How do you find the MAC address of your computer?
Windows: `ipconfig /all` (Physical Address) or `getmac`. Linux: `ip link show`. macOS: `ifconfig en0`. Neighbors: `arp -a`.

### Q5. Difference between MAC address and IP address?
MAC is L2, 48-bit, assigned by manufacturer, flat, local-only and changes every hop. IP is L3, 32/128-bit, assigned by admin/DHCP, hierarchical, routable and stays end-to-end.

## Intermediate

### Q6. How can you tell if a MAC is unicast or multicast?
Look at the least significant bit of the first byte (I/G bit): 0 = unicast, 1 = multicast. Practically, if the second hex digit is odd, it's multicast (e.g. `01:00:5E:...`).

### Q7. What is the difference between universally and locally administered addresses?
Universal (U/L bit = 0): burned-in by the vendor using its OUI, globally unique. Local (U/L bit = 1): set by admin/software (VMs, containers, randomized Wi-Fi), unique only within the network; second hex digit is 2, 6, A or E.

### Q8. Why do we need both MAC and IP addresses?
IP provides hierarchical, routable logical addressing for reaching any network. MAC delivers the frame to the exact NIC on the current link. Routers use IP to choose the next hop; the link uses MAC to get there. ARP links the two.

### Q9. Does the MAC address change as a packet travels across the Internet?
Yes. Each router strips the old L2 header and builds a new frame with its own outgoing interface as source MAC and the next hop as destination MAC. The IP addresses stay the same (unless NAT).

### Q10. What is MAC randomization?
Phones and PCs use random locally administered MACs on Wi-Fi (per network or per scan) to prevent tracking. It can break MAC-based DHCP reservations, captive portals and MAC filters.

## Advanced

### Q11. What is MAC flooding and how do you prevent it?
An attacker sends frames with thousands of fake source MACs, filling the switch's CAM table. The switch then floods unknown unicast traffic to all ports, letting the attacker sniff. Prevent with port security (`switchport port-security maximum 2`, violation shutdown/restrict) and 802.1X.

### Q12. Is MAC filtering on Wi-Fi a good security control?
No. MACs are sent in clear in every frame and can be changed easily, so an attacker can sniff an allowed MAC and spoof it. Use WPA2/WPA3-Enterprise (802.1X) or at least WPA3-Personal.

### Q13. Two devices end up with the same MAC on one VLAN. What symptoms appear?
The switch's MAC table flaps the entry between two ports ("MAC flapping" logs), causing intermittent connectivity for both. Common causes: cloned VMs with identical static MACs, misconfigured LAA, or loops. Fix by assigning unique MACs and checking for loops.

### Q14. A user's DHCP reservation stopped working after a phone OS update. Why?
The update enabled private (randomized) Wi-Fi MAC, so the DHCP server sees a new, unknown MAC and allocates from the pool. Fix: disable private address for that SSID or reserve by the new per-network MAC; for enterprise, use 802.1X identities instead of MACs.

### Q15. How does a switch find which port a host with a given MAC is on?
`show mac address-table address 001a.2b3c.4d5e` returns the VLAN and port. If it points to an uplink, repeat on the next switch (use CDP/LLDP neighbors) until reaching an access port. Get the MAC from the IP via `arp -a` or `show ip arp` on the gateway.
