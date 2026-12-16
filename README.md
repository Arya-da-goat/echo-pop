# Echo Pop! Voice Party

[Play online](https://echo-pop-live.honesttapir128.chatgpt.site/)

The single-page game in index.html includes 36 English spoken MP3 clips rendered with Kokoro, plus a custom audio importer for one-round challenges. The scripts are inline. The game server routes room requests to rooms.mjs. The database schema is in schema.sql. No third-party signalling or voice service runs during play.

## Player guide

Choose Solo, Pass the mic, or Play online. Online hosts choose a nickname, pack and round count, then share the six-character code or invite link. Use a different tab on each device. The host starts each match and advances after everyone submits. Players may replay the reference, record after the three-second countdown, try another take, and opt into sharing a replay before submitting. The vote star is for audience favourites and does not affect scores. Hosts can end a stuck round early. A host who uses Leave game passes the room to the next player. Refreshing the page and joining in the same tab restores membership when session storage is available.

## Audio and privacy

Record using HTTPS in a browser with permission to use the microphone. The app uses an AudioWorklet with a ScriptProcessor fallback. It trims silence, normalizes levels and compares relative pitch, energy and spectral bands with time alignment. Scores are estimates for friendly games. They do not verify words or prove who spoke. Audio effects change playback locally.

Use nicknames and share invites only with friends. Scores are computed on the device. Recordings stay on the device unless the player opts to share a take or creates a room using an uploaded challenge clip. Custom challenges use the first 4.5 seconds. Shared audio is stored in the room as compressed mono samples. Shared takes are cleared when the host advances. Room records expire after two hours without a move. The service checks for expired records when creating rooms and periodically during requests. Participants can save what they hear.

## Development

The public site runs on a Cloudflare Worker with a D1 database. GitHub Pages serves the same game and opens the public host for online rooms. For local play with the room backend, run `node server.mjs` using Node 24, then visit http://localhost:8000. Run `node test.cjs` to test room logic and recording timing. To check all spoken clips with FFmpeg installed, run `node test-audio.cjs`.
