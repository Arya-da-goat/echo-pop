# Echo Pop! Voice Party

[Play online](https://echo-pop-live.honesttapir128.chatgpt.site/)

The single-page game in index.html includes 36 recordings across three packs (Memes, Movie lines and Space radio), plus a custom audio importer for one-round challenges. The scripts are inline. The game server routes room requests to rooms.mjs. The database schema is in schema.sql. No third-party signalling or voice service runs during play.

## Player guide

Choose Solo, Pass the mic, or Play online. Online hosts choose a nickname, pack and round count, then share the six-character code or invite link. Use a different tab on each device. The host starts each match and advances after everyone submits. Players may replay the reference, record after the three-second countdown, try another take, and opt into sharing a replay before submitting. The vote star is for audience favourites and does not affect scores. Hosts can end a stuck round early. A host who uses Leave game passes the room to the next player. Refreshing the page and joining in the same tab restores membership when session storage is available.

Menu music starts with an interaction and can be switched off in the header. Previews and gameplay mute the loop. The blue waveform is the reference. Your microphone draws the pink waveform on the same time axis after GO. The shaded region ends at the length of the reference. Review aligns both trimmed recordings at their starts.

## Audio and privacy

Record using HTTPS in a browser with permission to use the microphone. The app uses an AudioWorklet with a ScriptProcessor fallback. It trims silence, normalizes levels and compares relative pitch, energy and spectral bands with time alignment. Scores are estimates for friendly games. They do not verify words or prove who spoke. Audio effects change playback locally.

Use nicknames and share invites only with friends. Scores are computed on the device. Recordings stay on the device unless the player opts to share a take or creates a room using an uploaded challenge clip. Custom challenges use the first 4.5 seconds. Shared audio is stored in the room as compressed mono samples. Shared takes are cleared when the host advances. Room records expire after two hours without a move. The service checks for expired records when creating rooms and periodically during requests. Participants can save what they hear.

## Development

The public site runs on a Cloudflare Worker with a D1 database. GitHub Pages serves the same game and opens the public host for online rooms. For local play with the room backend, run `node server.mjs` using Node 24, then visit http://localhost:8000. Run `node test.cjs` to test room logic and recording timing. To check all spoken clips with FFmpeg installed, run `node test-audio.cjs`.

## Audio credits

<div class="sources">
<h2>Menu music</h2>
<a href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400011">Monkeys Spinning Monkeys</a> by Kevin MacLeod (incompetech.com) · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Looped excerpt with fades.
<h2>Memes</h2>
<a href="https://vimeo.com/125095515">#INTRODUCTIONS</a> (2015) by LaBeouf, Rönkkö &amp; Turner with Central Saint Martins BA Fine Art 2015. Joshua Parker’s segment, performed by Shia LaBeouf. Five excerpts, including “Just Do It”, shared under the original <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA</a> terms for noncommercial use.
<p><a href="https://commons.wikimedia.org/wiki/File:Wilhelm_Scream.ogg">Wilhelm scream</a> · USC Cinematic Arts. Freesound recordings via <a href="https://gigawomp.com/">Gigawomp</a> · <a href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>.</p>
<a href="https://freesound.org/s/534387/">Bruh</a> · <a href="https://freesound.org/s/574887/">Skull laugh</a> · <a href="https://freesound.org/s/332451/">Ouchie</a> · <a href="https://freesound.org/s/841370/">Womp womp</a> · <a href="https://freesound.org/s/215558/">Dun dun duuun</a> · <a href="https://freesound.org/s/543914/">Female Wilhelm scream</a>
<h2>Movie lines</h2>
<a href="https://mango.blender.org/">Tears of Steel</a> (2012) · (CC) Blender Foundation | mango.blender.org · <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Twelve lines from the English film mix.
<h2>Space radio</h2>
<a href="https://www.nasa.gov/historical-sounds/">NASA historical recordings</a>, including <a href="https://commons.wikimedia.org/wiki/File:Phrase_de_Neil_Armstrong.oga">Apollo 11</a> and <a href="https://commons.wikimedia.org/wiki/File:Apollo13-wehaveaproblem.ogg">Apollo 13</a>. No endorsement implied.
<p>Audio has been trimmed, levelled and converted to mono MP3 for this game.</p>
</div>

