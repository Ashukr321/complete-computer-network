# Peer-to-Peer (P2P) Architecture — Interview Questions & Answers

## Basic

### Q1. What is P2P architecture?
A network model where peers communicate directly and each acts as both client and server, sharing resources without depending on a central always-on server. Examples: BitTorrent, blockchain networks, IPFS.

### Q2. How does P2P differ from client-server?
Client-server has fixed roles and a central server that can be a bottleneck and single point of failure; it is easier to secure and manage. P2P distributes load among peers, scales with users and is cheaper for the provider, but is harder to manage, secure and guarantee availability.

### Q3. What is a seeder and a leecher in BitTorrent?
A seeder has the complete file and only uploads. A leecher is still downloading and also uploads the pieces it already has. A leecher becomes a seeder when it finishes.

### Q4. What is a tracker?
A server that keeps track of which peers participate in a torrent's swarm and returns a peer list on announce. Modern clients can work trackerless using the Mainline DHT and peer exchange (PEX).

### Q5. Give advantages and disadvantages of P2P.
Pros: scalability, no single point of failure, low cost, resilience. Cons: availability depends on peers, security risks (malware, poisoned content), NAT traversal complexity, free riding, legal issues.

## Intermediate

### Q6. Explain the three types of P2P networks.
- **Unstructured**: random connections, search by flooding (Gnutella). Simple but expensive and incomplete search.
- **Structured (DHT)**: keys and nodes mapped to the same ID space, deterministic O(log n) routing (Chord, Kademlia).
- **Hybrid**: central index or super-peers for lookup, P2P for transfer (Napster, early Skype).

### Q7. What is a DHT and how does Kademlia find a key?
A distributed hash table stores (key, value) pairs across nodes, each node responsible for keys close to its ID. Kademlia measures distance as XOR of IDs; each node keeps k-buckets of contacts at increasing distances, and a lookup iteratively queries the closest known nodes, halving the distance each step, giving O(log n) hops.

### Q8. What is tit-for-tat in BitTorrent?
A peer uploads ("unchokes") to the ~4 peers that give it the highest download rate, recalculated every 10 s, and chokes others. Every 30 s it optimistically unchokes one random peer to discover better partners and bootstrap newcomers. This rewards contribution and discourages free riding.

### Q9. Why does BitTorrent use "rarest first" piece selection?
Downloading rarest pieces first spreads them across the swarm, so no piece disappears if the few peers holding it leave, and peers have something others want to trade. Exceptions: random first piece (to start trading quickly) and endgame mode (request last blocks from all peers).

### Q10. Why is P2P described as self-scalable?
Each new peer adds upload capacity as well as demand. Distribution time to N peers in client-server grows linearly (`N·F/u_s`), while in P2P the term is `N·F/(u_s + Σu_i)`, which grows slowly because Σu_i increases with N.

## Advanced

### Q11. How does blockchain use P2P networking?
Nodes form a P2P overlay and gossip transactions and blocks to peers. Each full node keeps a copy of the ledger and validates independently; consensus (proof-of-work or proof-of-stake) decides the next block without a central authority. Bitcoin nodes listen on TCP 8333 and bootstrap via DNS seeds.

### Q12. How do peers behind NAT connect to each other?
Use a rendezvous/signalling server, STUN to learn public IP:port mappings, and UDP (or TCP) hole punching where both peers send simultaneously to create NAT mappings. If symmetric NAT prevents it, traffic is relayed via TURN. WebRTC bundles this as ICE. UPnP/NAT-PMP can also open ports.

### Q13. What attacks are specific to P2P systems and how are they mitigated?
- **Sybil**: attacker creates many identities to control the overlay -> proof-of-work/stake, identity cost, reputation.
- **Eclipse**: surround a node with attacker peers -> diverse peer selection, outbound connection limits.
- **Content poisoning**: fake data -> per-piece cryptographic hashes.
- **Free riding**: tit-for-tat incentives.

### Q14. Design: a company must push a 5 GB update to 50,000 machines quickly. Client-server or P2P?
P2P-assisted distribution: a central origin seeds the update and machines share pieces with each other (as Windows Delivery Optimization and Facebook/Twitter deployment tools do). Add hash verification and signed manifests, restrict peers to the same subnet/site to save WAN bandwidth, and keep a server fallback. Pure client-server would need huge egress capacity.

### Q15. Why did Skype move away from P2P supernodes?
Mobile devices could not act as supernodes (battery, bandwidth, NAT), supernode reliability caused outages (2010), and features like multi-device sync, offline messaging and compliance needed centralized servers. Microsoft migrated it to cloud servers around 2012–2016.
