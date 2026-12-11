# WEP vs WPA (WPA2, WPA3) — Interview Questions & Answers

## Basic

### Q1. What are WEP, WPA, WPA2 and WPA3?
Successive Wi-Fi security protocols. WEP (1997, RC4, broken), WPA (2003, TKIP stopgap), WPA2 (2004, AES-CCMP, 802.11i), WPA3 (2018, SAE, forward secrecy, mandatory PMF).

### Q2. Why is WEP insecure?
Short 24-bit IV causes keystream reuse, weak IVs leak the key (FMS/PTW attacks crack it in minutes), CRC-32 integrity is not cryptographic (bit-flipping), static shared key, and no replay protection.

### Q3. What encryption does WPA2 use?
AES in CCMP mode (Counter mode + CBC-MAC), 128-bit keys, with a 48-bit packet number for replay protection. TKIP is optional/legacy and should be disabled.

### Q4. What is the difference between WPA2-Personal and WPA2-Enterprise?
Personal uses a single pre-shared passphrase for all users. Enterprise uses 802.1X with EAP and a RADIUS server, giving per-user credentials/certificates, individual revocation and auditing.

### Q5. What is the main improvement of WPA3?
SAE (Dragonfly) replaces PSK, resisting offline dictionary attacks and giving forward secrecy; PMF is mandatory; Enterprise gets a 192-bit security mode; OWE adds encryption to open networks.

## Intermediate

### Q6. Explain the WPA2 4-way handshake.
1. AP sends ANonce. 2. Client derives PTK from PMK, ANonce, SNonce and MAC addresses; sends SNonce + MIC. 3. AP derives PTK, verifies MIC, sends encrypted GTK + MIC. 4. Client ACKs; both install PTK/GTK. The PMK is never sent over the air.

### Q7. What is TKIP and why was it created?
Temporal Key Integrity Protocol: per-packet key mixing, 48-bit sequence counter and Michael MIC on top of RC4, so WEP-era hardware could be upgraded via firmware. It is deprecated due to attacks (Beck-Tews) and weak MIC.

### Q8. What is KRACK?
Key Reinstallation Attack (2017) on WPA2: an attacker replays handshake message 3, causing the client to reinstall an already-used key and reset its nonce/packet counter. Nonce reuse lets traffic be decrypted or injected. Fixed via software patches.

### Q9. How is WPA2-Personal attacked offline?
Capture the 4-way handshake (by deauthenticating a client) or the PMKID from the AP, then brute-force/dictionary the passphrase offline with hashcat, since PMK = PBKDF2(passphrase, SSID, 4096 iterations). Long random passphrases defeat it; WPA3-SAE prevents offline guessing.

### Q10. What is forward secrecy in WPA3?
Each SAE exchange creates a fresh, ephemeral secret. Learning the Wi-Fi password later does not allow decrypting previously captured traffic, unlike WPA2-PSK where password + captured handshake decrypts everything.

## Advanced

### Q11. You must secure Wi-Fi for a 2,000-employee company. What do you deploy?
WPA3-Enterprise (or WPA2/WPA3 Enterprise transition where legacy devices exist) with EAP-TLS certificates issued via MDM, RADIUS (e.g. NPS, ISE) with dynamic VLAN assignment, PMF required, separate guest SSID with OWE/WPA3-SAE isolated from corporate VLANs, WIPS for rogue AP detection, and WPS disabled.

### Q12. Why is WPA3 transition mode a risk?
It advertises both WPA2-PSK and WPA3-SAE with the same passphrase. An attacker can set up a rogue AP offering only WPA2, capture a WPA2 handshake from a client and crack the shared passphrase offline (downgrade). Use WPA3-only where possible and enable transition-disable indication.

### Q13. A user reports frequent disconnections and you suspect a deauthentication attack. What helps?
Deauth frames are unauthenticated without PMF. Enable 802.11w (PMF) as required (mandatory in WPA3), use WIPS to detect floods and locate the attacker. PMF does not stop RF jamming.

### Q14. Compare EAP-TLS and PEAP-MSCHAPv2.
EAP-TLS: mutual certificate authentication, no passwords, strongest, needs PKI on clients. PEAP-MSCHAPv2: server certificate creates a TLS tunnel, user authenticates with username/password inside. If clients do not validate the server certificate, an evil twin can capture MSCHAPv2 hashes and crack them.

### Q15. Is WEP with a 128-bit key secure enough for an old IoT device?
No. Key length does not fix IV reuse or the RC4 key-scheduling weaknesses; PTW recovers 104-bit keys in minutes. Put the device on an isolated VLAN/SSID with WPA2-AES at minimum, or replace it; firewall it from the corporate network.
