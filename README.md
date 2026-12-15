# Echo Pop!

A browser voice game with 12 original synthesized sounds and three rounds per match. Listen to each sound, tap Record and imitate it. Compare your recording with the original before banking your points.

- Solo keeps your best total on the device. Copy a challenge link from the final scoreboard to let a friend play your three sounds later. The link only contains the sound IDs and total, so use it for friendly play.
- Pass the mic lets two to six players take turns on the same device.
- Play online connects two to six players by invitation. Keep the host tab open. Everyone submits a score before the next round. A player leaving during a match ends that room.

## Run

Serve this directory from HTTPS or run `python -m http.server 8000` and visit http://localhost:8000 in a modern browser. Grant microphone access when recording. No build step. For GitHub Pages select the main branch and the root directory.

## How scoring works

Web Audio generates the target from a sequence of pitch sweeps. The microphone captures three seconds. A normalized autocorrelation estimates pitch. The game compares pitch contours relative to the median, energy envelopes and duration. Scores are approximate and intended for friendly play. Use headphones or a quiet room for best results.

## Network and privacy

Solo and local play require no online service. Online play loads PeerJS 1.5.5 from jsDelivr on demand, using public PeerJS signaling and WebRTC data channels. Players share nicknames, round information and scores. The game does not transmit voice recordings. Peers can learn network addresses. Share codes with trusted friends. Some networks block direct connections. If the direct connection times out, the game tries the ntfy.sh public relay with message caching disabled. Payloads use AES-GCM with a key derived from the invitation code. Treat this experimental relay as public infrastructure. Use nicknames, keep the invite private and expect occasional service interruptions. There is no reconnection service.

## Tests

Run `node test.cjs` with Node 20 or newer for synthetic audio checks, local scoring and simulated host/guest matches. These tests do not use a physical microphone or external network.
