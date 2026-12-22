# Private Messenger (GitHub Pages + WebRTC)

A static, two-person browser chat. Messages are encrypted with AES-256-GCM in the browser, sent over a WebRTC DataChannel, and stored locally in each participant's browser.

## Important architecture facts

- GitHub Pages hosts only the static files.
- PeerJS Cloud (`0.peerjs.com`) is used as a third-party signaling service to help browsers find each other. It is not your own backend, but the project is therefore **not literally service-free** and depends on that provider.
- Chat data travels over WebRTC. WebRTC DataChannels use DTLS encryption; this project additionally encrypts each message with AES-GCM using a key derived from the four-digit PIN with PBKDF2.
- A four-digit PIN has only 10,000 possible values. PBKDF2 slows guessing but does not make a four-digit secret strong. Do not use this for sensitive or high-risk communications. A future production version should use a high-entropy shared passphrase or QR-scanned key verification.
- The first person must choose **Create room**. The second person chooses **Join room** using the same PIN. Both clicking the same action cannot work as a room-discovery protocol.
- A room PIN is globally mapped to a predictable PeerJS room ID in this demo. Do not use a PIN that someone else may be using. The PeerJS public signaling service may rate-limit, change, or discontinue its free service.
- Message history is local to each browser. A peer receives a history snapshot when it connects. Deletion is sent to the other peer while connected and queued while this page remains open. If a user deletes messages while the other browser is offline, the deletion is not durably relayed after both pages close. There is no central deletion authority or guaranteed cross-device erasure.
- Clearing/deleting from the UI is a best-effort synchronized request, not a cryptographic guarantee that the other person cannot retain a copy, screenshot, export, or old browser backup.

## Publish on GitHub Pages

1. Create a GitHub repository, for example `private-messenger`.
2. Upload `index.html`, `styles.css`, `app.js`, and `README.md` to the repository root.
3. In **Settings → Pages**, select **Deploy from a branch**, choose `main` and `/ (root)`, then Save.
4. Open the published HTTPS URL on both devices. Use current versions of Chrome, Firefox, Safari, or Edge.
5. Person A enters a four-digit PIN and presses **Create room**.
6. Person B enters the same PIN and presses **Join room**.
7. Keep both pages open while chatting. If connection fails, check the PIN, ensure the host created the room first, and retry with a different PIN.

## Local testing

Serve the folder from localhost (for example with `python -m http.server 8000`) and open `http://localhost:8000`. Web Crypto requires a secure context: HTTPS or localhost. Opening `index.html` directly as a `file://` URL may not work.

## Data and privacy

Conversation records are stored under a room-specific key in `localStorage`. Clearing browser data or using a different browser/profile removes access to that local history. Do not assume localStorage is a secure vault; anyone with access to the browser profile may inspect it. The current implementation stores message text locally as plaintext after decryption, while network packets are AES-GCM encrypted. For stronger at-rest privacy, store encrypted records and unlock them with the PIN on each visit.

## Known limitations / production hardening

This is a functional starter, not a security-audited messenger. It does not provide identity authentication, verified peer identity, durable offline delivery, abuse prevention, rate limiting, or guaranteed synchronized deletion. The deterministic room ID is discoverable/guessable. Before production use, replace the four-digit PIN with a high-entropy secret, use an authenticated signaling service with access controls, implement robust reconnect and tombstone synchronization, encrypt local records at rest, and independently audit the protocol.
