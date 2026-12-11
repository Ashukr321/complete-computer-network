# Third-Party Cookies — Diagrams

## 1. Cross-site tracking with a third-party cookie

```mermaid
sequenceDiagram
    participant U as Browser
    participant A as ShoesSite
    participant T as AdTracker
    participant N as NewsSite
    U->>A: GET shoes.com page
    A->>U: HTML with tracker pixel from ads.tracker.com
    U->>T: GET pixel (page = running shoes)
    T->>U: Set-Cookie uid=U123 (SameSite=None, Secure)
    Note over T: Profile U123 likes running shoes
    U->>N: GET news.com page
    N->>U: HTML with ad slot from ads.tracker.com
    U->>T: GET ad with Cookie uid=U123
    T->>U: Retargeted running shoes ad
```

The same tracker cookie is sent from two unrelated sites, linking the visits into one profile.

## 2. Unpartitioned vs partitioned (CHIPS) cookie jar

```mermaid
flowchart TB
    subgraph OLD["Classic third-party cookies"]
        S1["Top site a.com"] --> J1["Single jar for widget.com - uid=U1"]
        S2["Top site b.com"] --> J1
    end
    subgraph NEW["Partitioned cookies (CHIPS) or Total Cookie Protection"]
        S3["Top site a.com"] --> J2["Jar (a.com, widget.com) - uid=X1"]
        S4["Top site b.com"] --> J3["Jar (b.com, widget.com) - uid=X2"]
    end
```

With partitioning the embedded widget sees a different identity on each top-level site, so it cannot correlate them.

## 3. How a browser treats a cross-site cookie today

```mermaid
flowchart TD
    A["Cross-site request to embedded domain"] --> B{"Browser policy"}
    B -->|"Safari ITP or Brave"| C["Third-party cookies blocked"]
    B -->|"Firefox Total Cookie Protection"| D["Cookie stored in partitioned jar per top site"]
    B -->|"Chrome default"| E{"Cookie has SameSite=None and Secure?"}
    E -->|"No"| F["Treated as Lax - not sent"]
    E -->|"Yes"| G{"Partitioned attribute?"}
    G -->|"Yes"| D
    G -->|"No"| H["Sent - unless user blocked third-party cookies"]
    C --> I["Embed may call Storage Access API"]
```

## 4. First-party vs third-party context

```text
Address bar:  https://news.com/article          <- top-level site = news.com
+-----------------------------------------------------------+
| news.com content          cookie: session=..  (1st party) |
|  +-----------------------------+                          |
|  | <iframe ads.tracker.com>    |  cookie: uid=U123        |
|  |                             |  (3rd party here)        |
|  +-----------------------------+                          |
|  <img analytics.example>    cookie: _id=...  (3rd party)   |
+-----------------------------------------------------------+
```
