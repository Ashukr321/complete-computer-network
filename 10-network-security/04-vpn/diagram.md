# VPN (Virtual Private Network) — Diagrams

## 1. Remote-access VPN topology

```mermaid
flowchart LR
    A["Remote laptop (VPN client)"] -->|"Encrypted tunnel over Internet"| B["VPN gateway / firewall"]
    A -.->|"Split tunnel: Internet traffic direct"| I["Internet (SaaS, video)"]
    B --> C["Corporate LAN 10.0.0.0/8"]
    C --> D["Intranet web server"]
    C --> E["File server"]
```

Corporate traffic is encrypted to the gateway; with split tunneling, general Internet traffic bypasses the tunnel.

## 2. Site-to-site VPN

```mermaid
flowchart LR
    subgraph BR["Branch office 192.168.10.0/24"]
        H1["Branch PCs"] --> R1["Branch router"]
    end
    subgraph HQ["Head office 10.0.0.0/16"]
        R2["HQ firewall"] --> S1["Data center servers"]
    end
    R1 ==>|"IPsec tunnel mode (ESP)"| R2
```

Hosts send normal packets; the gateways encrypt and encapsulate them transparently.

## 3. VPN connection setup (IKEv2 / IPsec)

```mermaid
sequenceDiagram
    participant C as Client
    participant G as VPNGateway
    participant S as InternalServer
    C->>G: IKE_SA_INIT (DH public value, nonce, proposals) UDP 500
    G->>C: IKE_SA_INIT response (DH value, nonce, chosen proposal)
    Note over C,G: Shared key derived, further messages encrypted (UDP 4500 if NAT)
    C->>G: IKE_AUTH (identity, certificate or EAP, traffic selectors)
    G->>C: IKE_AUTH response (identity, assigned IP, child SA)
    Note over C,G: ESP tunnel established
    C->>G: ESP packet (encrypted inner packet to 10.1.2.3)
    G->>S: Decrypted original packet
    S->>G: Reply
    G->>C: ESP encrypted reply
```

IKEv2 needs just 4 messages to authenticate and create the first child SA (RFC 7296).

## 4. Encapsulation (ESP tunnel mode)

```text
Original packet:
+-----------------+-----------+-----------------+
| IP hdr          | TCP hdr   | Data            |
| 10.8.0.25 ->    |           |                 |
| 10.1.2.3        |           |                 |
+-----------------+-----------+-----------------+

After IPsec ESP tunnel mode:
+----------------+------------+-----------------------------------------+-----------+
| New IP header  | ESP header | Orig IP hdr | TCP | Data | ESP trailer  | ESP auth  |
| 203.0.113.7 -> | SPI, Seq   |         ENCRYPTED part                  | (ICV)     |
| 198.51.100.10  |            |                                         |           |
+----------------+------------+-----------------------------------------+-----------+
 visible to ISP                 hidden from ISP                          integrity tag
```

Only the outer header (client to gateway) is visible on the public network.
