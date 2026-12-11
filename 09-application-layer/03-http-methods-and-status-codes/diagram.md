# HTTP Methods and Status Codes — Diagrams

## 1. Choosing a status code

```mermaid
flowchart TD
    A["Request received"] --> B{"Authenticated if required?"}
    B -- "No" --> S401["401 Unauthorized"]
    B -- "Yes" --> C{"Allowed to act?"}
    C -- "No" --> S403["403 Forbidden"]
    C -- "Yes" --> D{"Resource exists?"}
    D -- "No" --> S404["404 Not Found or 410 Gone"]
    D -- "Yes" --> E{"Method supported?"}
    E -- "No" --> S405["405 Method Not Allowed with Allow header"]
    E -- "Yes" --> F{"Body valid?"}
    F -- "Bad syntax" --> S400["400 Bad Request"]
    F -- "Wrong media type" --> S415["415 Unsupported Media Type"]
    F -- "Fails validation" --> S422["422 Unprocessable Content"]
    F -- "OK" --> G{"Conflicts with state?"}
    G -- "Yes" --> S409["409 Conflict"]
    G -- "No" --> H["200 OK, 201 Created, 202 Accepted or 204 No Content"]
```

A typical order of checks in an API handler and the status code each failure maps to.

## 2. Conditional GET with 304

```mermaid
sequenceDiagram
    participant C as Client
    participant S as Server
    C->>S: GET /profile
    S-->>C: 200 OK, ETag v7, body
    Note over C: Later, cached copy is stale
    C->>S: GET /profile with If-None-Match v7
    S-->>C: 304 Not Modified (no body)
    Note over C: Reuse cached body
```

Revalidation saves bandwidth: only headers travel when the resource is unchanged.

## 3. Post/Redirect/Get with 303

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Server
    B->>S: POST /orders (form submit)
    S-->>B: 303 See Other, Location /orders/981
    B->>S: GET /orders/981
    S-->>B: 200 OK (order page)
    Note over B: Refresh repeats the GET, not the POST
```

Prevents duplicate submissions when the user refreshes after a form POST.

```text
HTTP/1.1 response anatomy

HTTP/1.1 201 Created              <- status line: version SP code SP reason
Location: /api/orders/981         <- headers
Content-Type: application/json
Content-Length: 42
                                  <- blank line (CRLF)
{"id":981,"status":"pending"}     <- body

Status classes: 1xx info | 2xx success | 3xx redirect | 4xx client error | 5xx server error
```
