# Subnet Mask and Subnetting — Interview Questions & Answers

## Basic

### Q1. What is a subnet mask?
A 32-bit value where 1-bits mark the network portion and 0-bits the host portion of an IPv4 address. Example: 255.255.255.0 (/24) means the first 24 bits are network.

### Q2. How is the network ID calculated?
Bitwise AND of IP and mask. 192.168.1.130 AND 255.255.255.192 = 192.168.1.128.

### Q3. What is CIDR notation?
Writing the mask as a slash and count of 1-bits: 10.0.0.0/8, 192.168.1.0/26. It replaced classful masks and allows any prefix length.

### Q4. What are the formulas for subnets and hosts?
Subnets = 2^n (n borrowed bits). Hosts per subnet = 2^h − 2 (h host bits). Total addresses = 2^(32 − prefix).

### Q5. Why subnet a network?
Smaller broadcast domains, better performance, security segmentation (ACLs between subnets), efficient address use, and easier management per department/site.

## Intermediate

### Q6. Divide 192.168.1.0/24 into 4 subnets.
Borrow 2 bits → /26, block 64, 62 hosts each: 192.168.1.0/26 (.1–.62, bcast .63), .64/26 (.65–.126, .127), .128/26 (.129–.190, .191), .192/26 (.193–.254, .255).

### Q7. What network does 10.20.37.100/19 belong to?
/19 → mask 255.255.224.0, block size in third octet 32. 37 falls in 32–63. Network 10.20.32.0, broadcast 10.20.63.255, hosts 10.20.32.1–10.20.63.254 (8,190 hosts).

### Q8. What is the smallest subnet for 50 hosts?
Need 2^h − 2 ≥ 50 → h = 6 (62 hosts) → /26 (255.255.255.192).

### Q9. What is VLSM?
Variable Length Subnet Masking: using different prefix lengths inside one network to fit each segment (e.g. /25 for 100 hosts, /30 for WAN links). Allocate largest subnets first. Needs classless routing protocols.

### Q10. Why use /30 or /31 on point-to-point links?
A link needs only 2 addresses. /30 gives exactly 2 usable hosts (wasting network and broadcast). /31 (RFC 3021) has no network/broadcast and uses both addresses, saving space.

## Advanced

### Q11. Two hosts, 192.168.1.10/25 and 192.168.1.200/25, cannot ping each other on the same switch. Why?
/25 splits into 192.168.1.0–127 and 192.168.1.128–255. They are in different subnets, so each host sends traffic to its default gateway instead of ARPing directly. Without a router (or with wrong gateways) the ping fails. Fix: same mask/subnet or route between them.

### Q12. Summarise 172.16.8.0/24 through 172.16.15.0/24.
Third octets 8–15 = `00001000` to `00001111`: first 5 bits of the third octet common → 16 + 5 = 21. Summary **172.16.8.0/21** (8 networks, aligned on 8). Exactly covers those networks, nothing more.

### Q13. Design VLSM for 10.0.0.0/24: Sales 60 hosts, HR 28, IT 12, 3 WAN links.
- Sales /26: 10.0.0.0/26 (.1–.62)
- HR /27: 10.0.0.64/27 (.65–.94)
- IT /28: 10.0.0.96/28 (.97–.110)
- WAN /30s: 10.0.0.112/30, .116/30, .120/30
Free: 10.0.0.124 – .255 for growth.

### Q14. A host is configured 192.168.5.255/23. Is it valid?
/23 → 192.168.4.0 – 192.168.5.255; 192.168.5.255 is the broadcast, so not valid as a host. But 192.168.5.0/23 is a valid host (it is mid-range). Always check against the block, not the last octet.

### Q15. You must plan a VPC with room for 30 subnets of up to 500 hosts. What CIDR do you request?
Each subnet: 2^h − 2 ≥ 500 → h = 9 → /23 (510 hosts). 30 subnets → borrow 5 bits (32). Prefix = 23 − 5 = /18 (16,384 addresses), e.g. 10.10.0.0/18. Add margin and cloud-reserved IPs (AWS reserves 5 per subnet), so /17 or /16 is safer.
