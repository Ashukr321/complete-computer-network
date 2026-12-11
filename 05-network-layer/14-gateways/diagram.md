# Gateways — Diagrams

## 1. Default gateway decision on a host

```mermaid
flowchart TD
    A["Host 192.168.1.25/24 wants to send to destination IP"] --> B{"Destination in 192.168.1.0/24?"}
    B -- "Yes" --> C["ARP for destination MAC"]
    C --> D["Send frame directly to destination"]
    B -- "No" --> E["Look up default route 0.0.0.0/0 via 192.168.1.1"]
    E --> F["ARP for gateway MAC"]
    F --> G["Frame dst MAC = gateway, IP dst = remote host"]
    G --> H["Gateway router routes and NATs toward Internet"]
```

The subnet mask decides local versus remote; remote traffic is framed to the gateway's MAC while the IP destination stays the same.

## 2. Gateways connecting different networks

```mermaid
flowchart LR
    subgraph LAN["Home or office LAN"]
        PC["PC"]
        PH["IP phone"]
        SEN["Zigbee sensors"]
    end
    PC --> DG["Default gateway router with NAT"]
    DG --> NET["Internet"]
    PH --> VG["VoIP gateway - SIP to PSTN"]
    VG --> PSTN["Telephone network PSTN"]
    SEN --> IG["IoT gateway - Zigbee to MQTT over IP"]
    IG --> NET
    NET --> APIGW["API gateway"]
    APIGW --> MS1["Orders service"]
    APIGW --> MS2["Users service"]
```

Each gateway is a boundary point that translates between protocols or networks.

## 3. Device layer comparison

```text
OSI Layer        Device                What it understands
---------------  --------------------  ------------------------------
7 Application  |                     |
6 Presentation |  GATEWAY            |  Protocols, formats, apps
5 Session      |  (can span layers)  |
4 Transport    |                     |
---------------+---------------------+------------------------------
3 Network      |  ROUTER, L3 switch  |  IP addresses, routing table
---------------+---------------------+------------------------------
2 Data Link    |  SWITCH, BRIDGE     |  MAC addresses, MAC table
---------------+---------------------+------------------------------
1 Physical     |  HUB, REPEATER      |  Electrical signals, bits
```

Higher-layer devices understand more of the packet and can make richer decisions.
