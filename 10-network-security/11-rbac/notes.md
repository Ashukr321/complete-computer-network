# RBAC (Role-Based Access Control)

> Network Security · Topic 11

## Definition

**Role-Based Access Control (RBAC)** is an authorization model in which permissions are assigned to **roles**, and users acquire permissions by being assigned to roles. Instead of "Alice can delete invoices", you say "Accountants can delete invoices" and "Alice is an Accountant". It is standardized by NIST (Sandhu, Ferraiolo, Kuhn; ANSI INCITS 359-2004).

Authentication answers *who are you?*; RBAC is part of **authorization**: *what are you allowed to do?*

## How it works

1. **Define permissions** as (operation, object/resource) pairs: `invoice:read`, `invoice:delete`, `user:create`.
2. **Define roles** reflecting job functions: `viewer`, `editor`, `accountant`, `admin`.
3. **Assign permissions to roles** (PA - permission assignment).
4. **Assign users to roles** (UA - user assignment). A user can have many roles; a role has many users.
5. On login a **session** is created that activates a subset of the user's roles.
6. On each request, the policy decision point checks: does any active role of this user hold the required permission? Allow or deny (default deny).

## Key concepts / types

### Core elements

| Element | Meaning | Example |
|---------|---------|---------|
| User | Human or service identity | `alice`, `billing-service` |
| Role | Named job function, collection of permissions | `support_agent` |
| Permission | Approval to perform an operation on an object | `ticket:update` |
| Session | Mapping of a user to the subset of roles activated now | Alice activates `support_agent` only |
| UA / PA | User-role and permission-role assignment relations | many-to-many tables |

### NIST RBAC models

| Model | Adds | Description |
|-------|------|-------------|
| RBAC0 (Core / Flat) | Users, roles, permissions, sessions | Basic many-to-many assignments |
| RBAC1 (Hierarchical) | Role hierarchy | Senior roles inherit permissions of junior roles (`admin` > `editor` > `viewer`) |
| RBAC2 (Constrained) | Constraints | Separation of Duties (SoD), cardinality limits, prerequisite roles |
| RBAC3 (Symmetric/Consolidated) | RBAC1 + RBAC2 | Hierarchies and constraints together |

### Separation of Duties (SoD)

| Type | Rule | Example |
|------|------|---------|
| Static SoD (SSD) | A user cannot be **assigned** two conflicting roles | Same person cannot be both `purchase_requester` and `purchase_approver` |
| Dynamic SoD (DSD) | A user may hold both but cannot **activate** both in the same session | Cashier and cashier-supervisor, not at once |

### Principle of least privilege

Grant only the minimum permissions needed for a task, for the minimum time. RBAC supports it via fine-grained roles, session-based activation, and periodic access reviews. Anti-pattern: "role explosion" (hundreds of near-duplicate roles) or everyone being `admin`.

### Comparison with other access control models

| Model | Decision based on | Strengths | Weaknesses | Example |
|-------|------------------|-----------|------------|---------|
| ACL (Access Control List) | Per-object list of (subject, rights) | Simple, per-resource | Hard to manage at scale, no grouping | File system permissions, S3 bucket ACL |
| RBAC | User's roles | Easy to audit, maps to org structure | Coarse; context (time, location, ownership) is awkward; role explosion | Kubernetes RBAC, AWS IAM groups, admin panels |
| ABAC (Attribute-Based) | Attributes of user, resource, action, environment | Very fine-grained, context-aware ("owner can edit during business hours") | Complex policies, harder to audit | AWS IAM conditions, XACML, OPA policies |
| ReBAC (Relationship-Based) | Graph of relationships between subjects and objects | Natural for sharing/hierarchies ("editor of parent folder") | Needs a graph store, harder reasoning | Google Zanzibar, OpenFGA, SpiceDB, Google Drive sharing |
| DAC / MAC | Owner discretion / central labels | MAC is strong for classified data | Inflexible | Unix owners (DAC), SELinux (MAC) |

In practice systems are hybrid: RBAC for coarse permissions + ABAC/ReBAC rules for ownership ("users with `post:edit` can edit only their own posts").

## Implementation sketch

### Database schema

```sql
CREATE TABLE users        (id BIGSERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL);
CREATE TABLE roles        (id BIGSERIAL PRIMARY KEY, name TEXT UNIQUE NOT NULL,
                           parent_role_id BIGINT REFERENCES roles(id));  -- hierarchy (RBAC1)
CREATE TABLE permissions  (id BIGSERIAL PRIMARY KEY, name TEXT UNIQUE NOT NULL); -- e.g. 'invoice:delete'
CREATE TABLE user_roles   (user_id BIGINT REFERENCES users(id),
                           role_id BIGINT REFERENCES roles(id),
                           PRIMARY KEY (user_id, role_id));
CREATE TABLE role_permissions (role_id BIGINT REFERENCES roles(id),
                               permission_id BIGINT REFERENCES permissions(id),
                               PRIMARY KEY (role_id, permission_id));

-- Does user 42 have 'invoice:delete'? (flat RBAC0)
SELECT 1 FROM user_roles ur
JOIN role_permissions rp ON rp.role_id = ur.role_id
JOIN permissions p       ON p.id = rp.permission_id
WHERE ur.user_id = 42 AND p.name = 'invoice:delete' LIMIT 1;
```

### Express middleware

```js
// Permissions resolved at login and put into the session/JWT claims (keep it small, re-check on role change)
function requirePermission(perm) {
  return (req, res, next) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthenticated' });
    if (!req.user.permissions.includes(perm))
      return res.status(403).json({ error: 'Forbidden' });
    next();
  };
}

app.delete('/invoices/:id', authenticate, requirePermission('invoice:delete'), deleteInvoice);
```

Note: **401** = not authenticated, **403** = authenticated but not authorized.

## Real-world example

- **Kubernetes RBAC:** `Role`/`ClusterRole` (rules: apiGroups, resources, verbs) bound to users/groups/service accounts via `RoleBinding`/`ClusterRoleBinding`.
- **AWS IAM:** policies attached to roles/groups; services assume roles (STS) to get temporary credentials.
- **GitHub orgs:** Read, Triage, Write, Maintain, Admin repository roles.
- **PostgreSQL:** `CREATE ROLE`, `GRANT SELECT ON table TO role`, role inheritance.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|------------|---------------|
| Simple to understand and audit ("who is an admin?") | Role explosion when many contextual variations exist |
| Onboarding/offboarding = add/remove role | Cannot easily express ownership or time/location rules |
| Maps to org structure and compliance (SOX, HIPAA SoD) | Role hierarchies can grant unexpected inherited rights |
| Centralized, consistent policy | Stale role assignments (privilege creep) need periodic reviews |

## Key points to remember

- Users -> Roles -> Permissions; never assign permissions directly to users.
- Session = activated subset of a user's roles (enables least privilege and DSD).
- RBAC0 core, RBAC1 hierarchies, RBAC2 constraints (SoD), RBAC3 both.
- SSD restricts assignment; DSD restricts simultaneous activation.
- RBAC = who you are (role); ABAC = attributes and context; ReBAC = relationships; ACL = per-object list.
- Enforce authorization on the server for every request; default deny; 401 vs 403.
- Least privilege + periodic access reviews to fight privilege creep.

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
