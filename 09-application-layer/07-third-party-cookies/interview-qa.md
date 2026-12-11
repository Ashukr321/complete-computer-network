# Third-Party Cookies — Interview Questions & Answers

## Basic

### Q1. What is a third-party cookie?
A cookie belonging to a domain different from the top-level site in the address bar - set or read by embedded content such as ads, analytics, iframes or social widgets. Cookies set by the visited site itself are first-party.

### Q2. First-party vs third-party cookie?
First-party: set by the site you are visiting, used for login, cart, preferences. Third-party: set by embedded domains in a cross-site context, mainly for tracking and ads, but also SSO and embeds. The same cookie can be either depending on the context.

### Q3. Why are third-party cookies a privacy concern?
Because the same tracker is embedded on thousands of sites, its cookie acts as a persistent identifier that links a user's visits across sites into a detailed browsing profile, usually without the user's knowledge.

### Q4. What attributes must a cookie have to be sent in a third-party context?
`SameSite=None` and `Secure`. Without an explicit SameSite, Chrome treats cookies as Lax and does not send them on cross-site subrequests; `SameSite=None` without `Secure` is rejected.

### Q5. Which browsers block third-party cookies by default?
Safari (ITP, full blocking since 2020), Brave, and Firefox (ETP blocks known trackers and Total Cookie Protection partitions all third-party cookies). Chrome still allows them by default (with user controls and blocking in Incognito).

## Intermediate

### Q6. Explain how retargeting works with third-party cookies.
The tracker sets a unique ID cookie when the user visits an advertiser's site (via pixel or script) and records the products viewed. When the user later visits any publisher site that shows ads from the same network, the browser sends the same cookie, so the network recognises the user and shows ads for those products.

### Q7. What is cookie syncing?
Different ad platforms have different IDs for the same user. Through redirects/pixels (`a.com/sync` -> `b.com/match?partner_uid=...`), each platform learns the other's ID and stores a mapping, letting them share data and bid in real-time auctions for the same user.

### Q8. What is CHIPS?
Cookies Having Independent Partitioned State. The `Partitioned` attribute (with `Secure`, often `__Host-`) stores a third-party cookie in a jar keyed by the top-level site. Embedded services keep state per embedding site (e.g. a chat widget), but cannot track the user across different sites.

### Q9. What is Safari's ITP?
Intelligent Tracking Prevention uses on-device classification to identify trackers and, since 2020, blocks all third-party cookies. It also limits the lifetime of some first-party cookies set via JavaScript and of storage for sites reached via link decoration, and supports the Storage Access API for legitimate embeds.

### Q10. What do GDPR and the ePrivacy Directive require for cookies?
Non-essential cookies (analytics, advertising, tracking) require **prior, informed, freely given, opt-in consent**, which must be as easy to withdraw as to give. Strictly necessary cookies (session, security, cart) are exempt. Cookie walls and pre-ticked boxes are generally not valid consent.

## Advanced

### Q11. Your company's embedded chat widget stopped remembering users in Safari and Firefox. How do you fix it?
The widget relied on unpartitioned third-party cookies. Options:
- Use **partitioned cookies (CHIPS)** if per-site state is enough.
- Use the **Storage Access API** (`document.requestStorageAccess()` after a user gesture) to access first-party cookies when needed.
- Move authentication to tokens passed via `postMessage` from the host page, or host the widget on a subdomain of the customer (first-party).

### Q12. How does SSO break without third-party cookies and what replaces it?
Silent login checks via hidden iframes to the identity provider (e.g. OIDC `prompt=none`) need the IdP's cookie in a third-party context, which is blocked. Alternatives: top-level redirects to the IdP (first-party context), refresh tokens with the authorization code + PKCE flow, the **FedCM** API for browser-mediated federated login, or Storage Access API.

### Q13. What is CNAME cloaking and why do browsers care?
A tracker is served from a subdomain of the site (e.g. `metrics.shop.com` CNAME to `tracker.net`) so its cookies look first-party and bypass third-party restrictions. It may also receive first-party cookies scoped to `shop.com`, leaking session data. Safari caps lifetimes of cookies set via such responses; uBlock Origin on Firefox and Brave uncloak via DNS.

### Q14. Design a privacy-compliant analytics and advertising approach for a website.
- Use a Consent Management Platform; load non-essential scripts only after opt-in; honour Global Privacy Control.
- Prefer first-party analytics (own domain, short-lived cookies, IP anonymisation) and server-side event collection with data minimisation.
- Use contextual advertising and consented first-party data (logged-in users) instead of cross-site tracking.
- Set cookies with minimal lifetime, `Secure`, `SameSite=Lax`, and document them in a cookie policy.

### Q15. Why is fingerprinting considered worse than third-party cookies, and how do browsers respond?
Fingerprinting combines device attributes (user agent, screen, fonts, canvas/WebGL rendering, time zone) into an identifier without storing anything - users cannot see or delete it and consent is hard to manage. Browsers respond with reduced user-agent strings, randomised or restricted APIs (Brave farbling, Firefox resistFingerprinting, Safari advanced fingerprinting protection) and legal regimes treat it like cookies (consent still required in the EU).
