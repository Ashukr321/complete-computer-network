# Private vs Public IP Address — Diagrams

## 1. Private hosts reaching the Internet

```mermaid
flowchart LR
    subgraph LAN["Home LAN 192.168.1.0/24 (private)"]
        L["Laptop 192.168.1.10"]
        P["Phone 192.168.1.11"]
    end
    R["Home router, LAN 192.168.1.1, WAN 49.36.10.20 public"]
    I["Internet"]
    S["Server 8.8.8.8 public"]
    L --> R
    P --> R
    R -->|"PAT to 49.36.10.20"| I
    I --> S
```
Private addresses are used inside; the router translates them to its single public IP.

## 2. Public IP allocation hierarchy

```mermaid
flowchart TD
    IANA["IANA global pool"] --> ARIN["ARIN North America"]
    IANA --> RIPE["RIPE NCC Europe and Middle East"]
    IANA --> APNIC["APNIC Asia Pacific"]
    IANA --> LACNIC["LACNIC Latin America"]
    IANA --> AFRINIC["AFRINIC Africa"]
    APNIC --> ISP["ISPs and LIRs"]
    ISP --> CUST["Customers, static or dynamic public IPs"]
```
Public addresses flow down from IANA through regional registries to ISPs.

## 3. CGNAT (double NAT)

```text
 [Laptop 192.168.1.10] --> [Home router]          --> [ISP CGNAT]          --> Internet
                           LAN 192.168.1.1            inside 100.64.0.1        public 203.0.113.7
                           WAN 100.64.12.34           (shared by many homes)
                           NAT #1                     NAT #2

 Address space map
 10.0.0.0/8        private (RFC 1918)
 100.64.0.0/10     CGNAT shared space (RFC 6598)
 127.0.0.0/8       loopback
 169.254.0.0/16    link-local / APIPA
 172.16.0.0/12     private (RFC 1918)
 192.168.0.0/16    private (RFC 1918)
 everything else   mostly public (minus multicast, reserved, documentation)
```
