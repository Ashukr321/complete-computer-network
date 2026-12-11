# Bandwidth vs Throughput — Interview Questions & Answers

## Basic

### Q1. What is the difference between bandwidth and throughput?
Bandwidth is the maximum theoretical capacity of a link (e.g. 1 Gbps). Throughput is the actual rate at which data is successfully delivered over time. Throughput is always less than or equal to bandwidth because of overhead, congestion, latency and loss.

### Q2. What is goodput?
Goodput is the rate of useful application data delivered - excluding protocol headers, retransmitted packets and control traffic (ACKs). Goodput <= throughput <= bandwidth.

### Q3. What is latency and how is it different from bandwidth?
Latency is the delay for data to travel from source to destination (or RTT for round trip), measured in ms. Bandwidth is how much data can be sent per second. A link can have high bandwidth but high latency (satellite) or low bandwidth but low latency.

### Q4. Your ISP gives 100 Mbps. Why does your download show about 12 MB/s?
Download managers show megabytes per second; 100 Mbps / 8 = 12.5 MB/s. After protocol overhead (around 5%), about 11.5-12 MB/s is normal.

### Q5. Name the components of network delay.
Transmission delay (L/R), propagation delay (distance/speed), queuing delay (buffers), processing delay (router lookup/checks). Total nodal delay = sum of these.

## Intermediate

### Q6. What is the bandwidth-delay product and why does it matter?
BDP = bandwidth x RTT. It is the amount of data that must be in flight to keep the link fully utilized. If the TCP window is smaller than the BDP, the sender idles while waiting for ACKs and the link is under-utilized. Example: 1 Gbps x 100 ms = 100 Mb = 12.5 MB window needed.

### Q7. Calculate the max throughput of a TCP connection with a 64 KB window and 100 ms RTT.
Throughput = window / RTT = 65,535 x 8 bits / 0.1 s = 5.24 Mbps. Even on a 1 Gbps link, a single flow cannot exceed this without window scaling.

### Q8. What factors reduce throughput?
Latency (window/RTT limit), packet loss (retransmissions, cwnd reduction), congestion and queuing, protocol overhead, bottleneck links, small buffers/windows, shared or noisy media (Wi-Fi), end-host CPU/disk limits, and traffic shaping.

### Q9. What is a Long Fat Network (LFN) and how does TCP handle it?
A network with a large BDP (high bandwidth and/or high RTT), e.g. transcontinental 10 Gbps links. TCP handles it with **window scaling** (RFC 7323, scale factor up to 14 for windows up to 1 GB), selective ACK (SACK), and modern congestion control (CUBIC, BBR).

### Q10. How do you measure bandwidth, throughput and latency?
- Throughput: `iperf3 -c <server>` (TCP), `iperf3 -u -b <rate>` (UDP, also shows jitter and loss), speed tests.
- Latency: `ping`, `mtr`, `traceroute`.
- Link utilization: SNMP interface counters, NetFlow, `ifstat`/`nload`.
- Bandwidth itself is the interface/link specification.

## Advanced

### Q11. A company upgraded its WAN from 100 Mbps to 1 Gbps, but file copies between offices 80 ms apart still run at about 6 Mbps. Why?
The transfer is **window/latency-limited**, not bandwidth-limited. 6 Mbps x 0.08 s = 60 KB - matches a 64 KB window without scaling (or SMB with small block sizes). Fix: enable TCP window scaling / larger socket buffers, use parallel streams, a protocol tuned for high BDP, or WAN optimization. Upgrading bandwidth does nothing here.

### Q12. Calculate the time to transfer a 1 GB file over a 50 Mbps link with 2% overhead.
1 GB = 8 x 10^9 bits (decimal). Effective throughput = 50 x 0.98 = 49 Mbps. Time = 8,000 / 49 = **about 163 seconds** (about 2.7 minutes), ignoring slow start and handshakes.

### Q13. Why does packet loss hurt TCP throughput so much, even 1%?
TCP treats loss as congestion and cuts its congestion window (halves it in Reno, around 0.7x in CUBIC). The Mathis formula approximates throughput as MSS / (RTT x sqrt(p)). With MSS 1460 B, RTT 50 ms, p = 0.01: 1460 x 8 / (0.05 x 0.1) = about 2.3 Mbps (times ~1.22), regardless of link bandwidth. Loss-based congestion control is very sensitive on high-RTT paths; BBR helps.

### Q14. Users complain the network is "slow". How do you determine whether it is a bandwidth or latency problem?
- Check link utilization (SNMP/NetFlow): near 100% means bandwidth saturation.
- Run `ping`/`mtr`: high or variable RTT points to latency/queuing (bufferbloat) or a long path.
- Run `iperf3` single vs parallel streams: if parallel streams get much more total throughput, single-flow is window/latency-limited.
- Check for loss and retransmissions (`netstat -s`, Wireshark TCP analysis).
- Check app behaviour: chatty protocols with many round trips suffer from latency, not bandwidth.

### Q15. What is the maximum TCP goodput on a 1 Gbps Ethernet link with 1500-byte MTU?
Per frame on the wire: 1500 payload + 14 header + 4 FCS + 8 preamble + 12 IFG = 1538 bytes. TCP payload with 20 B IP + 20 B TCP headers = 1460 bytes. Efficiency = 1460/1538 = 94.9%, so max goodput approx **949 Mbps** (slightly less with TCP timestamps, about 941 Mbps).
