# Distance Vector Routing — Diagrams

## 1. Example topology

```mermaid
flowchart LR
    A["Router A"] ---|"cost 1"| B["Router B"]
    B ---|"cost 2"| C["Router C"]
    C ---|"cost 1"| D["Router D"]
    A ---|"cost 4"| D
```

Used in the worked example in notes.md: A reaches C at cost 3 via B after one exchange.

## 2. Distance vector update loop

```mermaid
flowchart TD
    S["Initialise: cost 0 to self, link cost to neighbours, infinity elsewhere"] --> T["Send own vector to all neighbours (periodic or triggered)"]
    T --> R["Receive neighbour vectors"]
    R --> U["For each destination: min over neighbours of link cost + neighbour cost"]
    U --> Q{"Any entry changed?"}
    Q -->|"Yes"| T
    Q -->|"No"| CV["Converged - wait for timer or topology change"]
    CV --> T
```

## 3. Count-to-infinity after link A-B fails

```mermaid
sequenceDiagram
    participant B as RouterB
    participant C as RouterC
    Note over B: Link to A fails, B sets A = infinity
    C->>B: My cost to A is 2
    Note over B: B believes A = 3 via C (loop)
    B->>C: My cost to A is 3
    Note over C: C updates A = 4 via B
    C->>B: My cost to A is 4
    Note over B: B updates A = 5 via C
    Note over B,C: Continues until metric 16 = unreachable in RIP
```

With split horizon, C would never advertise A back to B because C learned it from B.

## Chain view of the problem

```text
Before failure:   A ---1--- B ---1--- C
                  B: A=1 (direct)   C: A=2 (via B)

Link A-B breaks:  A    X    B ---1--- C

Exchange   B's cost to A    C's cost to A
   0           inf              2   (stale)
   1           3 (via C)        2
   2           3                4 (via B)
   3           5 (via C)        4
  ...         ...              ...
   n          16 = inf         16 = inf   (RIP)

Poison reverse: C advertises "A = 16" back to B, so B never picks C.
```
