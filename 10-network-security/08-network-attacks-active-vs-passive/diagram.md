# Network Attacks: Active vs Passive — Diagrams

## 1. Attack taxonomy

```mermaid
flowchart TD
    N["Network attacks"] --> P["Passive (observe only)"]
    N --> A["Active (modify or disrupt)"]
    P --> P1["Eavesdropping / sniffing"]
    P --> P2["Traffic analysis"]
    A --> A1["Masquerade"]
    A --> A2["Replay"]
    A --> A3["Message modification"]
    A --> A4["DoS / DDoS"]
    A --> A5["Man-in-the-middle"]
    A --> A6["Session hijacking"]
    A --> A7["Spoofing: IP, ARP, DNS, MAC"]
```

## 2. Passive vs active position

```mermaid
flowchart LR
    subgraph Passive["Passive: copy of traffic"]
        A1["Alice"] -->|"message"| B1["Bob"]
        A1 -.->|"copy"| E1["Eve listens"]
    end
    subgraph Active["Active: traffic passes through attacker"]
        A2["Alice"] -->|"message"| M["Mallory modifies or drops"]
        M -->|"altered message"| B2["Bob"]
    end
```

In a passive attack the message arrives unchanged; in an active attack the attacker controls what Bob receives.

## 3. ARP spoofing MITM

```mermaid
sequenceDiagram
    participant V as Victim
    participant M as Attacker
    participant G as Gateway
    M->>V: Gratuitous ARP - gateway IP is at attacker MAC
    M->>G: Gratuitous ARP - victim IP is at attacker MAC
    V->>M: Traffic meant for gateway
    M->>M: Sniff or modify
    M->>G: Forward traffic
    G->>M: Reply meant for victim
    M->>V: Forward reply
    Note over V,G: Defence - Dynamic ARP Inspection, static ARP, TLS, VPN
```

## 4. Replay attack and its fix

```text
Without nonce:
  Alice --[ "PAY 100 to Bob", MAC ]--> Bank      (Eve records it)
  Eve   --[ "PAY 100 to Bob", MAC ]--> Bank      (accepted again!)

With nonce / timestamp / sequence number:
  Alice --[ "PAY 100 to Bob", seq=42, t=10:00:01, MAC ]--> Bank
  Eve   --[ same message, seq=42 ]--> Bank  -> rejected (seq already used)
```
