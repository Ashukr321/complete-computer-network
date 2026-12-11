# RBAC (Role-Based Access Control) — Diagrams

## 1. Core RBAC model (users, roles, permissions, sessions)

```mermaid
flowchart LR
    U1["User: Alice"] -->|"UA"| R1["Role: Editor"]
    U2["User: Bob"] -->|"UA"| R2["Role: Viewer"]
    U1 -->|"UA"| R3["Role: Admin"]
    R1 -->|"PA"| P1["post:create"]
    R1 -->|"PA"| P2["post:update"]
    R2 -->|"PA"| P3["post:read"]
    R3 -->|"PA"| P4["user:delete"]
    S1["Session of Alice"] -.->|"activates"| R1
```

Users get permissions only through roles. Alice's current session activates just the Editor role (least privilege).

## 2. Role hierarchy (RBAC1)

```mermaid
flowchart TD
    A["Admin"] --> M["Manager"]
    M --> E["Editor"]
    E --> V["Viewer"]
    A -.- note1["Admin inherits every permission below"]
```

A senior role inherits all permissions of its junior roles.

## 3. Request authorization flow

```mermaid
sequenceDiagram
    participant C as Client
    participant G as API middleware
    participant P as Policy store
    participant H as Handler
    C->>G: DELETE /invoices/7 with session or JWT
    G->>G: Authenticate (else 401)
    G->>P: Roles and permissions of user 42?
    P-->>G: roles accountant, permissions invoice:delete
    alt has invoice:delete
        G->>H: Forward request
        H-->>C: 204 No Content
    else missing
        G-->>C: 403 Forbidden
    end
```

Authentication first, then a permission check against the user's roles, default deny.

```text
 users          user_roles         roles           role_permissions       permissions
+------+     +---------+------+  +----+--------+  +------+---------+    +----+----------------+
| id   |<----| user_id |role_id|->| id | name   |<-|role_id|perm_id |--->| id | name           |
+------+     +---------+------+  +----+--------+  +------+---------+    +----+----------------+
                                  parent_role_id (hierarchy)              e.g. invoice:delete
```
