# IMAP vs POP3

> Application Layer (OSI Layer 7) · Topic 15

## Definition

**POP3 (Post Office Protocol version 3, RFC 1939)** and **IMAP (Internet Message Access Protocol, IMAP4rev1 RFC 3501, IMAP4rev2 RFC 9051)** are **mail access (retrieval) protocols**: a mail client (Outlook, Thunderbird, phone mail app) uses them to read mail stored on a mail server. They are pull protocols. **SMTP (RFC 5321)** is the push protocol used to **send** mail and to relay it between servers. Both POP3 and IMAP run over TCP, typically protected with TLS.

| Protocol | Plain / STARTTLS port | Implicit TLS port |
|---|---|---|
| POP3 | 110 | 995 (POP3S) |
| IMAP | 143 | 993 (IMAPS) |
| SMTP (relay) | 25 | — |
| SMTP submission | 587 (STARTTLS) | 465 (implicit TLS, RFC 8314) |

## How it works

### POP3 – download and (usually) delete

1. Client opens TCP to port 110/995; server greets `+OK POP3 server ready`.
2. **AUTHORIZATION state**: `USER alice`, `PASS ****` (or `APOP`/SASL `AUTH`).
3. **TRANSACTION state**: client lists and downloads messages:
   - `STAT` → number of messages and total size
   - `LIST` → size of each message
   - `RETR n` → download message n
   - `DELE n` → mark message n for deletion
   - `UIDL` (unique ids, lets "leave on server" work), `TOP n k` (headers + k lines), `NOOP`, `RSET` (unmark deletes)
4. `QUIT` → **UPDATE state**: server actually deletes marked messages and closes.
5. Mail now lives only on that one device (unless "leave a copy on server" is enabled).

```text
S: +OK POP3 server ready
C: USER alice
S: +OK
C: PASS secret
S: +OK alice has 2 messages (3200 octets)
C: STAT
S: +OK 2 3200
C: RETR 1
S: +OK 1200 octets ... message ... .
C: DELE 1
S: +OK message 1 deleted
C: QUIT
S: +OK bye
```

### IMAP – mail stays on the server and is synchronized

1. Client connects to 143 (STARTTLS) or 993; commands are prefixed with **tags** (`a1`, `a2`) so responses can be matched.
2. `a1 LOGIN alice secret` (or `AUTHENTICATE` with OAuth2/XOAUTH2).
3. `a2 LIST "" "*"` lists folders (mailboxes); `a3 SELECT INBOX` opens one.
4. `a4 FETCH 1:10 (FLAGS ENVELOPE)` gets headers only; `BODY[]` fetches full body or specific MIME parts on demand.
5. `a5 STORE 3 +FLAGS (\Seen)` sets flags; `COPY`/`MOVE` to folders; `SEARCH` runs server-side search; `EXPUNGE` permanently removes `\Deleted` messages.
6. `a6 IDLE` (RFC 2177) keeps the connection open so the server **pushes** new-mail notifications.
7. Other devices see the same state (read/unread, folders) because the server is the source of truth.

### Where SMTP fits

Sender's client → **SMTP submission (587)** → sender's mail server (MTA) → **SMTP relay (25)** after DNS **MX** lookup → recipient's mail server → stored in mailbox → recipient client fetches via **POP3 or IMAP**. Webmail (Gmail web) uses HTTPS instead of POP3/IMAP for the last step.

## Key concepts / types

### Comparison

| Feature | POP3 | IMAP |
|---|---|---|
| RFC | 1939 | 3501 (v4rev1), 9051 (v4rev2) |
| Ports | 110 / 995 | 143 / 993 |
| Storage | Downloads to client, usually deletes from server | Stays on server, client caches |
| Multiple devices | Poor (each device gets different copy) | Excellent (synced state) |
| Folders | Only inbox | Server-side folders, hierarchy |
| Flags (read, answered, flagged) | Not synced | Synced: `\Seen`, `\Answered`, `\Flagged`, `\Deleted`, `\Draft` |
| Partial fetch | Whole message (`TOP` for headers) | Headers, body parts, attachments on demand |
| Server search | No | Yes (`SEARCH`) |
| Push / real time | No, polling | `IDLE` push |
| Offline access | Full (everything local) | Cached messages only |
| Server storage use | Low | High |
| Bandwidth | Downloads everything once | Efficient for many devices |
| Complexity | Simple, stateless-ish | Complex, stateful |
| Session states | Authorization → Transaction → Update | Not authenticated → Authenticated → Selected → Logout |

## Real-world example

Gmail exposes both: `imap.gmail.com:993` and `pop.gmail.com:995` (SSL), with `smtp.gmail.com:587` for sending, using OAuth 2.0 or app passwords. A user who reads mail on a phone, laptop and web will choose IMAP so that a message read on the phone also shows as read on the laptop. A single-PC user on a small mailbox quota with a need for offline archives might use POP3.

Test manually:

```bash
openssl s_client -connect imap.example.com:993 -crlf
a1 LOGIN user pass
a2 SELECT INBOX
```

## Advantages / Disadvantages

| | POP3 | IMAP |
|---|---|---|
| Advantages | Simple, full offline access, frees server space, privacy (mail off server) | Multi-device sync, folders, server search, partial fetch, push |
| Disadvantages | No sync, risk of losing mail if device dies, no folders | Needs server storage and connectivity, heavier server load, more complex |

## Key points to remember

- SMTP **sends/pushes** mail (25 relay, 587 submission, 465 implicit TLS); POP3/IMAP **retrieve/pull** mail.
- POP3: 110 / 995, RFC 1939, download-and-delete, commands USER, PASS, STAT, LIST, RETR, DELE, UIDL, TOP, RSET, QUIT.
- POP3 deletion happens only in the UPDATE state after QUIT.
- IMAP: 143 / 993, RFC 3501 / 9051, server-side folders, flags, search, partial fetch, IDLE push.
- IMAP commands are tagged; `EXPUNGE` actually removes `\Deleted` messages.
- Use TLS (995/993) or STARTTLS; prefer OAuth 2.0 over plain passwords.
- Modern alternatives: JMAP (RFC 8620/8621, JSON over HTTP), Exchange ActiveSync, Microsoft Graph.
- References: [RFC 1939](https://www.rfc-editor.org/rfc/rfc1939), [RFC 9051](https://www.rfc-editor.org/rfc/rfc9051), [RFC 5321](https://www.rfc-editor.org/rfc/rfc5321).

📊 Diagram: [diagram.md](diagram.md)

❓ Interview Q&A: [interview-qa.md](interview-qa.md)
