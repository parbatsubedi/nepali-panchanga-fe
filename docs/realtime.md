# Web: video calling, real-time messages, WSS

Code: `src/components/connect/`, `src/lib/secure/`.

## Audio and video calls
| Technology | Used for |
|---|---|
| `livekit-client` (WebRTC) | Joining rooms; `adaptiveStream` and `dynacast` on |
| LiveKit E2EE worker (`livekit-client/e2ee-worker`) | Frame encryption, one key per device; no call without it |
| Encrypted message channel | Carries the media keys; a new key when members change |
| `getUserMedia` through LiveKit | Camera and microphone |

## Real-time message sync
| Technology | Used for |
|---|---|
| Browser `WebSocket` | Events and typing; on an event the data is fetched over HTTP |
| `fetch` REST calls (`/inbox`, `/inbox/ack`) | Reading and acknowledging messages |
| Reconnect with backoff (1 s to 30 s) | Catches up from the inbox after a drop |
| Page Visibility API | Closes the socket after a tab is hidden for 60 s, unless in a call |
| IndexedDB | Keys and message history, kept in the browser |
| Web Locks + BroadcastChannel | Only the newest tab is active |
| `@noble/curves`, `@noble/hashes`, `@noble/post-quantum` | Ed25519, X25519, HKDF, ML-KEM-768 |
| WebCrypto | AES-256-GCM |

An incoming call rings only while a tab holds the socket; the web has no push notifications.

## WSS
| Technology | Used for |
|---|---|
| `wss://<site>/calling/ws` | Chosen automatically on an HTTPS page, `ws://` otherwise |
| `NEXT_PUBLIC_WS_URL` | Overrides the socket address |
| Next.js rewrite `/calling/*` | Proxies the API to the same origin |
| LiveKit URL from the call ticket | Call signalling, `wss://` in production |

Messaging needs a secure context (HTTPS or localhost). TLS is done by the Nginx proxy in the backend repo.
