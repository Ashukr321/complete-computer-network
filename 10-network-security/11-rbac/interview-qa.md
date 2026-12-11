# RBAC (Role-Based Access Control) — Interview Questions & Answers

## Basic

### Q1. What is RBAC?
An authorization model where permissions are attached to roles and users receive permissions by being assigned roles. Example: role `editor` has `post:create`, `post:update`; Alice is an `editor`.

### Q2. Authentication vs authorization?
Authentication verifies identity (login, password, MFA, token validation) - failure is **401 Unauthorized**. Authorization decides what an authenticated identity may do (RBAC check) - failure is **403 Forbidden**.

### Q3. Why not assign permissions directly to users?
It does not scale: with N users and M permissions management becomes N x M. Roles group permissions by job function, so onboarding/offboarding is one assignment change and audits ask "who has role X" instead of inspecting each user.

### Q4. What is the principle of least privilege?
Give each user/service only the permissions needed for its task, for only as long as needed. Reduces blast radius when accounts are compromised or make mistakes.

### Q5. What is a session in RBAC?
A mapping from a user to the subset of their assigned roles that are currently active. A user with `admin` and `viewer` may activate only `viewer` for routine work (like `sudo` only when needed).

## Intermediate

### Q6. Explain RBAC0, RBAC1, RBAC2, RBAC3.
| Model | Feature |
|-------|---------|
| RBAC0 | Core: users, roles, permissions, sessions |
| RBAC1 | + role hierarchies (inheritance) |
| RBAC2 | + constraints (SoD, cardinality, prerequisites) |
| RBAC3 | RBAC1 + RBAC2 combined |

### Q7. Static vs dynamic separation of duties?
Static SoD forbids **assigning** conflicting roles to the same user (requester and approver). Dynamic SoD allows assignment but forbids **activating** both in one session. Both prevent a single person completing a fraud-prone workflow alone.

### Q8. RBAC vs ABAC?
RBAC: decision by role membership - simple, auditable, coarse. ABAC: decision by attributes of subject, resource, action and environment (department, owner, time, IP) - fine-grained and context-aware but harder to manage. Common hybrid: RBAC for "can edit posts", ABAC for "only own posts, only during business hours".

### Q9. What is ReBAC and when is it better?
Relationship-Based Access Control decides based on graph relationships: "user is viewer of doc if they are editor of its parent folder or member of a group that owns it". Ideal for sharing-heavy products (Google Drive, GitHub, Notion). Implementations: Google Zanzibar, OpenFGA, SpiceDB.

### Q10. Should permissions be embedded in a JWT?
Small, stable claims (roles) are fine and save DB lookups, but the token stays valid until expiry, so role revocation is delayed. Mitigate with short-lived access tokens + refresh, a revocation list, or resolving permissions server-side from a cache keyed by user ID. Avoid huge permission lists in tokens (header size).

## Advanced

### Q11. Design authorization for a multi-tenant SaaS (organizations with admins, members, billing managers).
- Roles are **scoped per tenant**: `memberships(user_id, org_id, role)`.
- Every query filters by `org_id` from the authenticated context (never from the request body).
- Permission check = role in *this* org has permission, plus ownership rules (ABAC) where needed.
- Superadmin/support access is separate, audited and time-boxed.
- Central policy module or engine (OPA, Casbin, OpenFGA) to avoid scattered `if` checks.

### Q12. Your company has 400 roles, many nearly identical. What happened and how do you fix it?
**Role explosion**: roles were created for every combination of function x region x project. Fix: role mining to merge duplicates, move contextual dimensions (region, project, ownership) into attributes (ABAC) or relationships (ReBAC), keep roles as job functions, add periodic access reviews and role owners.

### Q13. A bug lets users view other users' invoices by changing `/invoices/123` to `/invoices/124`. RBAC said "allowed". Why?
That is an **IDOR / Broken Object Level Authorization** (OWASP API #1). RBAC checked the action (`invoice:read`) but not the object. Fix: enforce object-level checks (`invoice.org_id == user.org_id` or ownership) in the data access layer, use scoped queries, and test with multiple accounts.

### Q14. How do you implement role hierarchy efficiently?
Store `parent_role_id` (or a role closure table), and resolve the effective permission set at login or role change with a recursive query (`WITH RECURSIVE`), cache it per role in Redis, and invalidate on changes. Keep hierarchies shallow to keep inheritance understandable.

### Q15. How does Kubernetes implement RBAC?
`Role` (namespaced) / `ClusterRole` (cluster-wide) define rules of `apiGroups`, `resources`, `verbs` (get, list, create, delete...). `RoleBinding` / `ClusterRoleBinding` bind them to subjects (users, groups, ServiceAccounts). It is purely additive (no deny rules); check with `kubectl auth can-i delete pods --as alice -n dev`.
