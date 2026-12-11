# Peer-to-Peer (P2P) Architecture

> Network Fundamentals · Topic 5

## Definition

**Peer-to-peer (P2P)** is a network application architecture in which end hosts (**peers**) communicate **directly with each other**, and every peer can act as **both client and server** — requesting resources and serving them. There is minimal or no reliance on always-on central servers. Capacity grows with the number of peers (**self-scalability**), because each new peer brings both demand and upload capacity.

## How it works

1. **Bootstrap / join** — a new peer contacts known peers, a tracker, or bootstrap nodes to learn about the overlay network.
2. **Discovery / lookup** — the peer finds who has the resource: flooding queries (unstructured), DHT lookup (structured), or asking an index server (hybrid).
3. **Direct transfer** — data is exchanged directly between peers, often in pieces from many peers in parallel.
4. **Serving** — the peer simultaneously uploads what it has to others.
5. **Churn handling** — peers join and leave constantly; the overlay repairs routing tables and replicates data.
6. **NAT traversal** — peers behind NAT use STUN, hole punching, or relays (TURN) to connect.

## Key concepts / types

### Types of P2P networks

| Type | How lookup works | Examples | Pros | Cons |
|------|------------------|----------|------|------|
| Unstructured (pure) | Random overlay, query flooding / random walk | Gnutella (early), Freenet | Simple, resilient, supports complex queries | Flooding is costly, rare items may not be found |
| Structured (DHT) | Keys hashed onto an ID space; each node owns a range; O(log n) lookup | Chord, Kademlia (BitTorrent Mainline DHT, IPFS, Ethereum discovery), Pastry, CAN | Guaranteed, efficient lookup | Exact-match only, churn maintenance overhead |
| Hybrid / centralized index | Central server(s) or super-peers hold the index; transfer is P2P | Napster (central index), Kazaa/early Skype (supernodes), BitTorrent with tracker | Fast search | Index server is a single point of failure/control |

### Comparison: P2P vs client-server

| Aspect | Client-server | P2P |
|--------|---------------|-----|
| Roles | Fixed: server serves, client requests | Every peer is client and server |
| Central control | Yes | Little or none |
| Scalability | Server capacity is the bottleneck | Capacity grows with peers |
| Cost | Provider pays for servers and bandwidth | Distributed across users |
| Single point of failure | Server (unless replicated) | None (pure P2P) |
| Security/management | Easier, centralized | Harder: trust, malicious peers |
| Data availability | High, server always on | Depends on peers online |
| Examples | Web, email, banking | BitTorrent, blockchain, IPFS |

**Distribution time** (Kurose & Ross) to send a file of size F to N peers:
- Client-server: `D_cs ≥ max{ N·F / u_s , F / d_min }` — grows linearly with N.
- P2P: `D_p2p ≥ max{ F / u_s , F / d_min , N·F / (u_s + Σu_i) }` — grows much more slowly because uploads add up.

### How BitTorrent works

| Term | Meaning |
|------|---------|
| .torrent / magnet link | Metadata: file names, piece size, SHA-1 hash of each piece (SHA-256 in v2), tracker URLs / info-hash |
| Tracker | Server that tells peers who else is in the swarm (or trackerless via DHT + PEX) |
| Swarm | All peers sharing a given torrent |
| Seeder | Peer with the complete file, only uploads |
| Leecher | Peer still downloading (also uploads pieces it has) |
| Piece | Fixed-size chunk (typically 256 KB to a few MB) verified by hash; split into 16 KB blocks |

Steps:
1. Client opens the .torrent/magnet, contacts the tracker (HTTP/UDP) or DHT to get a peer list.
2. Connects via TCP (or uTP over UDP) to peers; exchanges **bitfields** showing which pieces each has.
3. Requests **rarest pieces first** so rare pieces spread and the swarm stays healthy.
4. Verifies each piece's hash; corrupt pieces are discarded.
5. **Tit-for-tat choking**: every 10 s it uploads to the ~4 peers giving it the best download rate ("unchoked"); every 30 s it **optimistically unchokes** a random peer to discover better partners and let newcomers start.
6. When complete, it becomes a seeder.

### Other examples

- **Blockchain (Bitcoin, Ethereum)**: every full node stores the ledger and gossips transactions/blocks; consensus (PoW/PoS) replaces a central authority. Bitcoin uses TCP port 8333.
- **Early Skype**: supernode-based hybrid P2P for directory and relays; later moved to Microsoft cloud servers.
- **IPFS**: content-addressed files located through a Kademlia DHT.
- **WebRTC**: browser-to-browser media/data channels after signalling via a server.

## Real-world example

A Linux distribution ISO released on BitTorrent: thousands download it simultaneously, and each downloader uploads pieces to others, so the publisher's seed server serves only a fraction of the total traffic. With a pure server, bandwidth cost and download time would grow linearly with users.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Self-scaling: more peers = more capacity | Unreliable availability (churn) |
| No single point of failure (pure P2P) | Security: malware, poisoning, Sybil attacks |
| Low infrastructure cost | Hard to manage, monitor, or update |
| Resilient and censorship-resistant | NAT/firewall traversal is complex |
| Uses idle edge resources | Free riding; uses users' upload bandwidth |
| | Legal issues (copyright) and ISP throttling |

## Key points to remember

- Peers are both clients and servers; architecture is self-scalable.
- Types: unstructured (flooding), structured (DHT, O(log n) lookup), hybrid (central index/supernodes).
- BitTorrent: torrent file/magnet, tracker or DHT, swarm, seeders/leechers, pieces with hash checks, rarest first, tit-for-tat with optimistic unchoking.
- Distribution time grows linearly with N in client-server, sub-linearly in P2P.
- Challenges: churn, NAT, security, free riders.
- Examples: BitTorrent, blockchain, IPFS, WebRTC, early Skype.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
