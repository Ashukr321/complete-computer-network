# IMAP vs POP3 — Interview Questions & Answers

## Basic

### Q1. What is the difference between SMTP, POP3 and IMAP?
SMTP (RFC 5321) sends and relays email (push). POP3 (RFC 1939) and IMAP (RFC 3501/9051) let a client retrieve email from its own mailbox server (pull). A full email path uses SMTP to deliver, then POP3 or IMAP to read.

### Q2. Which ports do POP3 and IMAP use?
POP3: 110 (plain/STARTTLS), 995 (implicit TLS). IMAP: 143 (plain/STARTTLS), 993 (implicit TLS). SMTP: 25 (server relay), 587 (submission with STARTTLS), 465 (submission with implicit TLS).

### Q3. How does POP3 handle messages?
By default it downloads messages to the client and deletes them from the server (download-and-delete). Clients can be configured to "leave a copy on server", using `UIDL` to track which messages were already downloaded.

### Q4. List common POP3 commands.
`USER`, `PASS` (login), `STAT` (count and total size), `LIST` (per-message sizes), `RETR n` (download), `DELE n` (mark delete), `RSET` (undo deletes), `TOP n k` (headers + k lines), `UIDL` (unique ids), `NOOP`, `QUIT` (commit and close). Responses start with `+OK` or `-ERR`.

### Q5. Why is IMAP better for multiple devices?
Mail, folders and flags (`\Seen`, `\Flagged`, `\Answered`, `\Deleted`) live on the server, so every device sees the same synchronized state. With POP3, each device downloads its own copy and read status is not shared.

## Intermediate

### Q6. What is IMAP IDLE?
An extension (RFC 2177, built into IMAP4rev2) where the client sends `IDLE` and the server keeps the connection open, pushing untagged responses (`EXISTS`, `EXPUNGE`, `FETCH`) when the mailbox changes. It gives near real-time notification without polling; the client re-issues IDLE about every 29 minutes.

### Q7. What are POP3 session states?
- **Authorization**: after greeting, client authenticates.
- **Transaction**: client lists, retrieves and marks messages.
- **Update**: after `QUIT`, the server deletes marked messages and closes.
If the connection drops before `QUIT`, no messages are deleted.

### Q8. How does deletion work in IMAP?
`STORE n +FLAGS (\Deleted)` only flags a message. `EXPUNGE` (or `CLOSE` on the selected mailbox) permanently removes all `\Deleted` messages. Many clients instead `MOVE` to a Trash folder. `UID EXPUNGE` removes only specified messages.

### Q9. Why are IMAP commands tagged?
Each command has a client-chosen tag (`a1`, `a2`) and the server's completion response echoes it (`a1 OK`). This allows pipelining several commands and matching responses, while untagged `*` responses carry data or unsolicited updates.

### Q10. STARTTLS vs implicit TLS — which is preferred?
Implicit TLS (993/995/465) starts TLS immediately. STARTTLS (143/110/587) begins in plaintext and upgrades, which can be vulnerable to stripping attacks if not enforced. RFC 8314 recommends implicit TLS for mail submission and access.

## Advanced

### Q11. A user configured POP3 on their phone and now their laptop shows no new emails. Why and how do you fix it?
The phone downloaded and deleted messages from the server, so the laptop finds nothing. Fix: switch both clients to IMAP, or enable "leave a copy on server" on all POP3 clients. Restore lost mail from the phone if needed.

### Q12. Design mail access for a company with mobile and remote users.
IMAPS (993) and SMTP submission (587/465) only, with TLS 1.2+; disable plain 110/143 externally. Use OAuth 2.0/modern auth with MFA instead of basic passwords. Quotas and server-side archiving, IDLE or ActiveSync for push, MDM for phones, and DMARC/SPF/DKIM for outgoing mail. Consider webmail over HTTPS for browsers.

### Q13. How would you troubleshoot an IMAP login failure?
- Test reachability: `Test-NetConnection imap.host -Port 993` / `nc -vz`.
- Test TLS: `openssl s_client -connect imap.host:993 -crlf`, then `a1 LOGIN user pass`.
- Check response: `NO [AUTHENTICATIONFAILED]` → credentials, app password, or basic auth disabled (needs OAuth).
- Check certificate errors, server logs (Dovecot), account lockouts, and firewall rules.

### Q14. What is the bandwidth impact of IMAP vs POP3 on a slow link?
POP3 downloads every full message (including attachments) once. IMAP can fetch only headers (`ENVELOPE`) and specific MIME parts on demand, so on slow mobile links it loads faster and avoids downloading large attachments unless opened. However IMAP keeps more round trips and a persistent connection.

### Q15. Is there a modern replacement for IMAP?
**JMAP** (RFC 8620 core, RFC 8621 mail) — a JSON-over-HTTPS API with efficient delta sync and push, designed for mobile and web. Microsoft uses Exchange ActiveSync/EWS/Graph API. IMAP remains the universal standard for third-party clients.
