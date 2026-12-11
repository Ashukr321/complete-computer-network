# Classes of IP Addressing — Interview Questions & Answers

## Basic

### Q1. What are the classes of IPv4 addresses?
Five classes: A (1–126, /8), B (128–191, /16), C (192–223, /24) for unicast; D (224–239) for multicast; E (240–255) reserved/experimental. 127 is loopback.

### Q2. How do you identify the class of an address?
By the leading bits of the first octet: `0` A, `10` B, `110` C, `1110` D, `1111` E. Equivalently by the first-octet decimal range.

### Q3. What are the default subnet masks?
Class A 255.0.0.0 (/8), Class B 255.255.0.0 (/16), Class C 255.255.255.0 (/24). Classes D and E have no default mask.

### Q4. How many hosts per network in each class?
A: 2^24 − 2 = 16,777,214. B: 2^16 − 2 = 65,534. C: 2^8 − 2 = 254. Subtract 2 for network ID and broadcast.

### Q5. What are the private IP ranges?
RFC 1918: 10.0.0.0/8 (class A), 172.16.0.0/12 (class B range 172.16–172.31), 192.168.0.0/16 (class C range). Not routable on the public Internet; used with NAT.

## Intermediate

### Q6. Why are there only 126 usable class A networks?
7 network bits give 128 values, but 0.0.0.0/8 is reserved for "this network" and 127.0.0.0/8 for loopback, leaving 1–126.

### Q7. How many class B and class C networks exist?
B: 14 network bits (after `10`) = 2^14 = 16,384. C: 21 network bits (after `110`) = 2^21 = 2,097,152.

### Q8. What is class D used for? Give examples.
IP multicast, one-to-many delivery to a group. 224.0.0.0/24 is link-local control: 224.0.0.1 all hosts, 224.0.0.2 all routers, 224.0.0.5/6 OSPF, 224.0.0.9 RIPv2, 224.0.0.251 mDNS. 239.0.0.0/8 is administratively scoped.

### Q9. What is APIPA?
Automatic Private IP Addressing: when DHCP fails, Windows/macOS self-assign an address from 169.254.0.0/16 (link-local). Seeing 169.254.x.x usually means the DHCP server was unreachable.

### Q10. Why was classful addressing replaced?
Rigid sizes wasted addresses (an org needing 500 hosts took a class B with 65,534), class B space ran out, and many class C allocations bloated routing tables. CIDR (RFC 1519, 1993) allowed arbitrary prefixes and aggregation.

## Advanced

### Q11. An organisation needs 4,000 host addresses. Compare classful and CIDR allocation.
Classful: class C has only 254, so it gets a class B (65,534), wasting ~94%, or 16 class Cs needing 16 routes. CIDR: a /20 gives 2^12 − 2 = 4,094 hosts in a single routing entry.

### Q12. Is 192.168.1.0/22 a valid network? What does that tell you about classes?
No: a /22 network must start on a multiple of 4 in the third octet; the network containing 192.168.1.0 under /22 is 192.168.0.0/22 (192.168.0.0–192.168.3.255). It shows CIDR ignores class boundaries: a "class C" range carries a /22 mask.

### Q13. Why might routing protocols like RIPv1 break with modern addressing?
RIPv1 is classful: it does not send masks and auto-summarises at class boundaries. Discontiguous subnets of the same classful network (e.g. 10.1.0.0/16 and 10.2.0.0/16 separated by 172.16.x) get summarised as 10.0.0.0/8 from both sides, causing wrong routing. RIPv2, OSPF, EIGRP carry masks.

### Q14. Why is 240.0.0.0/4 still unused despite IPv4 exhaustion?
It is reserved (class E), and many OS stacks, routers and firewalls historically treat it as invalid, so deploying it publicly would break reachability for many hosts. Proposals to reclaim it never gained consensus; effort went to IPv6 and NAT instead.

### Q15. A host has 10.5.20.7 with mask 255.255.255.0. Is it class A? What is its network?
By first octet it is class A, but class is irrelevant once an explicit mask is used. With /24, network = 10.5.20.0, broadcast = 10.5.20.255, hosts 10.5.20.1–254. Interviewers check that you apply the given mask, not the classful default.
