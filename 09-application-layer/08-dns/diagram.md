# DNS — Diagrams

## 1. Domain name hierarchy

```mermaid
flowchart TD
    R["Root (dot)"] --> COM["com"]
    R --> ORG["org"]
    R --> IN["in"]
    COM --> EX["example.com"]
    COM --> GOO["google.com"]
    ORG --> WIKI["wikipedia.org"]
    IN --> COIN["co.in"]
    EX --> WWW["www.example.com"]
    EX --> MAIL["mail.example.com"]
```
The namespace is an inverted tree. Each node can delegate its subtree to other name servers via NS records.

## 2. Resolution summary

```mermaid
sequenceDiagram
    participant C as Client
    participant R as RecursiveResolver
    participant Root as RootServer
    participant TLD as ComTLD
    participant A as Authoritative
    C->>R: Recursive query www.example.com A
    R->>Root: Query www.example.com
    Root-->>R: Referral to com TLD servers
    R->>TLD: Query www.example.com
    TLD-->>R: Referral to ns1.example.com
    R->>A: Query www.example.com
    A-->>R: A 93.184.215.14 TTL 3600
    R-->>C: Answer, cached for TTL
```
The client makes one recursive query. The resolver does iterative queries and caches each answer.

## 3. DNS message format

```text
 DNS header (12 bytes)
 0                   1
 0 1 2 3 4 5 6 7 8 9 0 1 2 3 4 5
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|              ID               |   match query to response
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|QR| Opcode |AA|TC|RD|RA| Z |RCODE|  QR=0 query/1 response, AA authoritative,
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+  TC truncated, RD/RA recursion desired/available
|            QDCOUNT            |   number of questions
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|            ANCOUNT            |   number of answer RRs
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|            NSCOUNT            |   number of authority RRs
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
|            ARCOUNT            |   number of additional RRs
+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+-+
| Question | Answer | Authority | Additional |

 Resource record: NAME | TYPE | CLASS | TTL | RDLENGTH | RDATA
 RCODE: 0 NOERROR, 2 SERVFAIL, 3 NXDOMAIN, 5 REFUSED
```
