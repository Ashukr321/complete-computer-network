# Private vs Public IP Address — Interview Questions & Answers

## Basic

### Q1. What is the difference between a private and a public IP?
A public IP is globally unique and routable on the Internet. A private IP (RFC 1918) is used only inside a local network, can be reused by any organization, and is not routed on the Internet, so it needs NAT to get out.

### Q2. List the private IPv4 ranges.
10.0.0.0/8 (10.0.0.0–10.255.255.255), 172.16.0.0/12 (172.16.0.0–172.31.255.255), 192.168.0.0/16 (192.168.0.0–192.168.255.255).

### Q3. Who assigns public IP addresses?
IANA allocates blocks to the five RIRs (ARIN, RIPE NCC, APNIC, LACNIC, AFRINIC), which allocate to ISPs/LIRs, which assign to customers.

### Q4. How do you find your private and public IP?
Private: `ipconfig` (Windows) or `ip addr` (Linux). Public: visit a "what is my IP" site or `curl ifconfig.me`, or check the router's WAN status.

### Q5. Is 172.32.1.1 private?
No. Only 172.16.0.0–172.31.255.255 is private, so 172.32.1.1 is a public address.

## Intermediate

### Q6. How does a device with a private IP access the Internet?
Its default gateway (router) performs NAT/PAT, replacing the private source IP and port with the router's public IP and a tracked port, and reverses the translation for replies.

### Q7. What is 100.64.0.0/10?
Shared Address Space (RFC 6598) for carrier-grade NAT, between the ISP's CGNAT device and customer routers. It is neither RFC 1918 nor public, chosen to avoid clashing with customers' own private ranges.

### Q8. What is a 169.254.x.x address?
IPv4 link-local (APIPA, RFC 3927), self-assigned when DHCP fails. It works only on the local segment and indicates a DHCP problem.

### Q9. Static vs dynamic public IP?
Static: same public IP always, needed for servers, VPN endpoints, allow-lists; costs extra. Dynamic: ISP may change it (DHCP/PPPoE); fine for normal browsing; use Dynamic DNS if you need a name.

### Q10. What are the IPv6 equivalents of private and public addresses?
Unique Local Addresses fc00::/7 (fd00::/8 in practice) are like private; global unicast 2000::/3 is public; fe80::/10 is link-local. IPv6 is plentiful, so hosts usually get global addresses and NAT isn't needed.

## Advanced

### Q11. Two companies merge and both use 10.0.0.0/16. What problems arise and how do you solve it?
Overlapping subnets break routing and site-to-site VPNs (the same address exists on both sides). Options: renumber one side, use NAT on the VPN (twice NAT / policy NAT) to map one side to a non-overlapping range, or use proxies. Lesson: pick less common private ranges (e.g. 10.137.0.0/16) when designing.

### Q12. You set up port forwarding but the service is still unreachable from outside. Router WAN shows 100.72.5.9. Why?
That address is in 100.64.0.0/10, so the ISP is using CGNAT. Inbound traffic hits the ISP's NAT first, which has no forwarding rule. Fix: ask the ISP for a public/static IP, use IPv6, or use a reverse tunnel (VPN/cloud relay).

### Q13. Why do ISPs filter RFC 1918 addresses at their borders?
Private addresses are not unique, so packets sourced from them can't be routed back and are often spoofed. RFC 1918 and BCP 38 recommend filtering them (bogon filtering) to prevent leaks and spoofing attacks.

### Q14. In AWS, how do private and public IPs work for an EC2 instance?
The instance only sees its private VPC IP on its interface. The Internet Gateway maps an attached public/Elastic IP 1:1 (static NAT) to it. Instances in private subnets go out through a NAT Gateway (PAT) and cannot be reached inbound.

### Q15. Should servers on the Internet ever use private IPs?
Yes, behind a load balancer or reverse proxy: only the load balancer has a public IP; backends use private IPs. This reduces attack surface and conserves public addresses.
