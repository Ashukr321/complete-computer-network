# Third-Party Cookies

> Application Layer (OSI Layer 7) · Topic 7

## Definition

A **third-party cookie** is a cookie set by, or sent to, a domain **other than the site shown in the browser's address bar** (the top-level site). It happens when a page embeds resources from another site - ads, analytics scripts, social "Like" buttons, iframes, tracking pixels - and that other site reads or writes its own cookies.

| | First-party cookie | Third-party cookie |
|---|---|---|
| Set by | The site you are visiting (`news.com`) | An embedded domain (`ads.tracker.com`) |
| Context | Same-site request | Cross-site request |
| Typical purpose | Login, cart, preferences | Cross-site tracking, ad targeting, retargeting, embedded widgets, SSO |
| Browser default | Allowed | Blocked or partitioned in Safari, Firefox and Brave; Chrome allows by default (user-controllable) |

Whether a cookie is first- or third-party depends on **context**, not on the cookie itself: `facebook.com`'s cookie is first-party on facebook.com but third-party inside a Like button on `news.com`.

## How it works - cross-site ad tracking

1. User visits `shoes.com`. The page includes `<img src="https://ads.tracker.com/pixel?page=running-shoes">` or a tracker script.
2. Browser requests `ads.tracker.com`. The tracker responds with `Set-Cookie: uid=U123; Domain=tracker.com; SameSite=None; Secure; Max-Age=31536000`.
3. Tracker logs: "U123 viewed running shoes on shoes.com" (it also gets the `Referer` and page parameters).
4. Later the user visits `news.com`, which embeds an ad slot from the same `ads.tracker.com`.
5. Browser sends `Cookie: uid=U123` to `ads.tracker.com` (cross-site request, allowed because `SameSite=None; Secure`).
6. Tracker recognises U123 and serves a **retargeted** running-shoes ad, building a **cross-site browsing profile** over time.
7. **Cookie syncing**: trackers redirect between each other (`tracker-a.com/sync?uid=U123` -> `tracker-b.com/match?a_uid=U123`) to match their IDs, sharing profiles across ad networks (used in real-time bidding).

## Key concepts / types

### SameSite=None; Secure requirement

- Since Chrome 80 (2020), cookies without a `SameSite` attribute are treated as **`SameSite=Lax`**, so they are **not sent in cross-site subrequests**.
- A cookie that must work in a third-party context must explicitly set **`SameSite=None`** and **`Secure`** (HTTPS only). Without `Secure`, `SameSite=None` cookies are rejected.

### Legitimate uses of third-party cookies

| Use | Example |
|---|---|
| Embedded content | YouTube video, Google Maps, chat widgets remembering preferences |
| Federated login / SSO | Identity provider iframes, "Sign in with" flows (now moving to FedCM) |
| Payments | Embedded payment iframes |
| Analytics and ads | Cross-site conversion measurement, frequency capping |
| Multi-domain apps | Same company on different registrable domains |

### Browser restrictions

| Browser | Mechanism | What it does |
|---|---|---|
| Safari (WebKit) | **ITP - Intelligent Tracking Prevention** (2017 onward) | Blocks all third-party cookies by default since 2020; also caps lifetime of some script-set first-party cookies (7 days) and link-decorated tracking |
| Firefox | **ETP - Enhanced Tracking Protection** (default 2019) and **Total Cookie Protection** (default since 2022) | Blocks known trackers; gives each top-level site its own separate cookie jar (partitioning) |
| Brave | Shields | Blocks third-party cookies and trackers by default |
| Chrome / Edge | User settings, **CHIPS**, Storage Access API, Privacy Sandbox history | Google planned to phase out third-party cookies (Privacy Sandbox, with APIs like Topics, Protected Audience, Attribution Reporting), delayed several times, and in 2024-2025 reversed course: third-party cookies remain enabled by default with user controls, and many Privacy Sandbox APIs were later wound down. Incognito blocks third-party cookies by default. Check current status, as this keeps changing |
| Edge | Tracking prevention levels (Basic, Balanced, Strict) | Blocks known trackers |

### CHIPS - partitioned cookies

- **Cookies Having Independent Partitioned State**: the `Partitioned` attribute.
- `Set-Cookie: __Host-widget=1; Secure; Path=/; SameSite=None; Partitioned`
- The cookie is stored in a jar keyed by **(top-level site, cookie domain)**. A chat widget embedded in `a.com` and in `b.com` gets **two different cookies**, so it keeps state per embedding site but **cannot track across sites**.

### Storage Access API

Lets an embedded iframe request access to its unpartitioned (first-party) cookies via `document.requestStorageAccess()`, usually after a user gesture and sometimes a prompt. Used by Safari and Firefox, also supported in Chrome.

### Privacy laws and consent

| Law / rule | Key points |
|---|---|
| GDPR (EU, 2018) | Cookie identifiers are personal data; processing needs a legal basis - for tracking, **explicit opt-in consent**. Fines up to 4% of global turnover or 20 million euros |
| ePrivacy Directive (EU "cookie law") | Storing or reading non-essential information on a device requires **prior consent**; strictly necessary cookies (session, cart, security) are exempt |
| CCPA / CPRA (California) | Right to know and **opt out** of sale/sharing of personal information ("Do Not Sell or Share" link) |
| Others | UK GDPR and PECR, Brazil LGPD, India DPDP Act 2023 |

Consent Management Platforms (CMPs) show cookie banners; the IAB **Transparency and Consent Framework (TCF)** passes consent strings to ad vendors. **Global Privacy Control (GPC)** is a browser signal for opting out.

### Alternatives to third-party cookies

| Alternative | Idea |
|---|---|
| First-party data | Logged-in users, newsletters, loyalty programs |
| Server-side tracking / conversion APIs | Site sends events server-to-server to ad platforms |
| Contextual advertising | Target by page content, not user history |
| Universal IDs (hashed email based) | E.g. Unified ID 2.0 - consented, login-based identifiers |
| Privacy-preserving APIs | Attribution reporting, aggregated measurement (browser-dependent) |
| FedCM | Browser-mediated federated login without third-party cookies |
| Partitioned storage (CHIPS) | For embeds that need state but not tracking |

Bad alternatives that browsers fight: **browser fingerprinting**, **CNAME cloaking** (tracker disguised as a first-party subdomain), bounce tracking and link decoration (`?fbclid=`, `?gclid=`).

## Real-world example

A user reads `recipes.com`, which embeds a social share button from `social.com`. The browser sends `social.com`'s login cookie with the button request, so `social.com` learns that this logged-in user read this recipe - even without clicking. In Safari or Firefox (Total Cookie Protection), the button gets either no cookie or a partitioned one specific to `recipes.com`, breaking the cross-site link.

Check in Chrome DevTools: Application > Cookies, and the Issues panel, which flags third-party cookie and SameSite problems.

## Advantages / Disadvantages

| Advantages | Disadvantages |
|---|---|
| Enable embedded services and SSO across domains | Enable invisible cross-site tracking and profiling |
| Ad-funded free content, ad measurement | Privacy risk; legal compliance burden (GDPR consent) |
| Simple for developers | Increasingly blocked - brittle; CSRF exposure if SameSite=None |

## Key points to remember

- Third-party = cookie of a domain different from the **top-level site** in the address bar; context-dependent.
- Used for cross-site tracking, retargeting, cookie syncing, but also SSO, embeds, payments.
- Must be **`SameSite=None; Secure`** to work cross-site; missing SameSite defaults to Lax in Chrome.
- Safari **ITP** blocks them (since 2020); Firefox **ETP + Total Cookie Protection** partitions them; Chrome still allows by default after abandoning its deprecation plan.
- **CHIPS (`Partitioned`)** = per-top-level-site jar: embeds keep state, tracking breaks.
- **Storage Access API** lets embeds request their cookies with user involvement.
- GDPR + ePrivacy require **prior opt-in consent** for non-essential cookies; CCPA gives opt-out.
- Alternatives: first-party data, server-side events, contextual ads, FedCM, privacy-preserving APIs.

📊 Diagram: [diagram.md](diagram.md)
❓ Interview Q&A: [interview-qa.md](interview-qa.md)
