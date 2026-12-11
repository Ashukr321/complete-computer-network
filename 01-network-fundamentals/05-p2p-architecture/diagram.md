# Peer-to-Peer (P2P) Architecture — Diagrams

## 1. P2P mesh vs client-server star

```mermaid
flowchart LR
    subgraph CS["Client-server"]
        S["Server"]
        C1["Client 1"] --> S
        C2["Client 2"] --> S
        C3["Client 3"] --> S
    end
    subgraph P2P["Peer-to-peer"]
        P1["Peer 1"] <--> P2["Peer 2"]
        P2 <--> P3["Peer 3"]
        P3 <--> P4["Peer 4"]
        P4 <--> P1
        P1 <--> P3
    end
```

In P2P every node both requests and serves data; there is no central bottleneck.

## 2. BitTorrent download flow

```mermaid
sequenceDiagram
    participant L as New leecher
    participant T as Tracker or DHT
    participant A as Seeder A
    participant B as Leecher B
    L->>T: Announce info-hash
    T-->>L: List of peers A and B
    L->>A: Handshake and bitfield
    L->>B: Handshake and bitfield
    A-->>L: Unchoke
    L->>A: Request rarest piece 7
    A-->>L: Piece 7 blocks
    Note over L: Verify SHA-1 hash of piece 7
    L->>B: Have piece 7
    B->>L: Request piece 7
    L-->>B: Piece 7 blocks, tit-for-tat
```

Pieces are fetched from many peers in parallel and re-shared immediately after hash verification.

## 3. Types of P2P overlays

```mermaid
flowchart TD
    A["P2P networks"] --> B["Unstructured"]
    A --> C["Structured DHT"]
    A --> D["Hybrid"]
    B --> B1["Query flooding, Gnutella"]
    C --> C1["Chord, Kademlia, IPFS"]
    D --> D1["Central index Napster, supernodes early Skype, BitTorrent tracker"]
```

Structured overlays give O(log n) lookups; unstructured ones are simpler but rely on flooding.
