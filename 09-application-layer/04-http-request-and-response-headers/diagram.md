# HTTP Request and Response Headers — Diagrams

## 1. HTTP message structure

```text
REQUEST                                   RESPONSE
+---------------------------------+       +---------------------------------+
| GET /index.html HTTP/1.1        |       | HTTP/1.1 200 OK                 |  <- start line
+---------------------------------+       +---------------------------------+
| Host: www.example.com           |       | Content-Type: text/html         |
| User-Agent: Mozilla/5.0         |       | Content-Length: 1256            |  <- header fields
| Accept: text/html               |       | Cache-Control: max-age=3600     |
| Accept-Encoding: gzip, br       |       | ETag: "v42"                     |
+---------------------------------+       +---------------------------------+
| (empty line CRLF)               |       | (empty line CRLF)               |  <- end of headers
+---------------------------------+       +---------------------------------+
| (optional body)                 |       | <html> ... </html>              |  <- body
+---------------------------------+       +---------------------------------+
```

Both messages share the same layout: start line, headers, blank line, body.

## 2. Conditional request with ETag

```mermaid
sequenceDiagram
    participant B as Browser
    participant S as Server
    B->>S: GET /logo.png
    S-->>B: 200 OK, ETag v42, Cache-Control no-cache, body
    Note over B: Stores logo.png with ETag v42
    B->>S: GET /logo.png, If-None-Match v42
    alt Resource unchanged
        S-->>B: 304 Not Modified, no body
    else Resource changed
        S-->>B: 200 OK, ETag v43, new body
    end
```

Revalidation saves bandwidth: an unchanged resource costs only a small 304 response.

## 3. CORS preflight flow

```mermaid
sequenceDiagram
    participant JS as JS on app.example.com
    participant BR as Browser
    participant API as api.example.com
    JS->>BR: fetch PUT /items with JSON and Authorization
    BR->>API: OPTIONS /items, Origin, Access-Control-Request-Method PUT
    API-->>BR: 204, Access-Control-Allow-Origin app.example.com, Allow-Methods PUT
    alt Preflight allowed
        BR->>API: PUT /items with Origin header
        API-->>BR: 200 OK, Access-Control-Allow-Origin app.example.com
        BR-->>JS: Response readable
    else Preflight rejected
        BR-->>JS: CORS error, response blocked
    end
```

The browser, not the server, enforces CORS; a non-simple request triggers an OPTIONS preflight first.
