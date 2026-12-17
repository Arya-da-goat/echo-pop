# Echo Pop

[Play on GitHub Pages](https://arya-da-goat.github.io/echo-pop/)

A browser voice party game with six original 3D performers and 160 challenges. Players can also bring a short custom clip. The 36 built-in clips work without external audio requests. Streaming packs fetch short clips from third parties with a SHA-256 check. Unavailable clips are excluded from the common online deck.

## Player guide

Pick a character, allow mic access and stay in the foreground. In online rooms, each player presses Ready before the host starts. A prompt plays once, then a three-second countdown leads directly into recording. The capture lasts the duration of the reference. Scores estimate pitch, rhythm and tone. They do not check the words. The studio shows the group during playback, then zooms to your performer for the countdown. The animated mouth responds locally to volume. The game plays completed takes for the room and allows favourite votes. Skip to send no audio. Solo and pass-the-mic takes stay local.

## Accounts

Open Account on GitHub Pages and use an email, nickname and passkey. Signing in restores the avatar and nickname. The app stores a public key and a digest tied to the address for the profile. There is no email verification or password reset. A passkey identifies the profile. Keep it accessible to sign in. The in-memory profile lasts until sign-out or page reload. Sign in again to restore it. No email goes to other players. Guest mode does not require registration.

## Audio and privacy

Share codes with friends only. Everyone in the room can hear and save completed takes. The game disables your microphone track between takes and stops it on leaving or finishing. Shared recordings are removed on round advance or lobby reset. Room data expires after two hours of inactivity. Custom clips use the first 4.5 seconds. Preloading contacts the clip providers. The game does not send them your microphone input.

## Development

GitHub Pages serves the client. The room API runs on a separate Cloudflare Worker with D1. It uses server timestamps, client clock calibration, scheduled Web Audio playback and versioned room updates. Hardware delay and browser throttling can affect sync. Use Node 24 and run `npm ci`, then `npm start` and open http://localhost:8000. The local test database is in memory. Run `npm test` with FFmpeg installed. The self-contained client includes WebP frames rendered from original 3D models. The Blender scripts in art/ are optional and are not needed at runtime.

## Welcome emails

The hosted Worker uses the account handler in accounts.mjs with a D1 binding. Welcome.gs is the companion Google Apps Script. Its script property WELCOME_KEY must match the server secret of the same name. The Worker also needs the web app deployment URL in WELCOME_URL. Keep both out of the repository. Deploy the script as the dedicated sender with permission to send email. It checks the signature and freshness before sending a fixed account notice. When disconnected, the game shows the delivery status and account creation still works. The local test uses an in-memory mailer and sends nothing.

## Audio credits

<div class="sources">
<h2>Menu music</h2>
<a target="_blank" rel="noopener noreferrer" href="https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100844">Cipher</a> by Kevin MacLeod (incompetech.com) · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a>. Looped excerpt with fades.
<h2>Streaming clips</h2>
Short audio references for the imitation challenges play from <a target="_blank" rel="noopener noreferrer" href="https://github.com/3kh0/soundboard">3kh0’s soundboard</a> and <a target="_blank" rel="noopener noreferrer" href="https://soundbuttons.com/">SoundButtons</a>. The recordings belong to their respective owners. This game is independent and unaffiliated with the featured creators or studios. Playing streamed clips contacts the audio provider.
<h2>Classics</h2>
<a target="_blank" rel="noopener noreferrer" href="https://vimeo.com/125095515">#INTRODUCTIONS</a> (2015) by LaBeouf, Rönkkö &amp; Turner with Central Saint Martins BA Fine Art 2015. Joshua Parker’s segment, performed by Shia LaBeouf. Five excerpts, including “Just Do It”, shared under the original <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA</a> terms for noncommercial use.
<p><a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Wilhelm_Scream.ogg">Wilhelm scream</a> · USC Cinematic Arts. Freesound recordings via <a target="_blank" rel="noopener noreferrer" href="https://gigawomp.com/">Gigawomp</a> · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/publicdomain/zero/1.0/">CC0</a>.</p>
<a target="_blank" rel="noopener noreferrer" href="https://freesound.org/s/534387/">Bruh</a> · <a target="_blank" rel="noopener noreferrer" href="https://freesound.org/s/574887/">Skull laugh</a> · <a target="_blank" rel="noopener noreferrer" href="https://freesound.org/s/332451/">Ouchie</a> · <a target="_blank" rel="noopener noreferrer" href="https://freesound.org/s/841370/">Womp womp</a> · <a target="_blank" rel="noopener noreferrer" href="https://freesound.org/s/215558/">Dun dun duuun</a> · <a target="_blank" rel="noopener noreferrer" href="https://freesound.org/s/543914/">Female Wilhelm scream</a>
<h2>Movie lines</h2>
<a target="_blank" rel="noopener noreferrer" href="https://mango.blender.org/">Tears of Steel</a> (2012) · (CC) Blender Foundation | mango.blender.org · <a target="_blank" rel="noopener noreferrer" href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Twelve lines from the English film mix.
<h2>Space radio</h2>
<a target="_blank" rel="noopener noreferrer" href="https://www.nasa.gov/historical-sounds/">NASA historical recordings</a>, including <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Phrase_de_Neil_Armstrong.oga">Apollo 11</a> and <a target="_blank" rel="noopener noreferrer" href="https://commons.wikimedia.org/wiki/File:Apollo13-wehaveaproblem.ogg">Apollo 13</a>. No endorsement implied.
<p>Built-in audio has been trimmed, levelled and converted to mono MP3 for this game.</p>
</div>


## Font notices

Copyright 2020 The Anton Project Authors (https://github.com/googlefonts/AntonFont.git)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.


Copyright 2020 The Space Grotesk Project Authors (https://github.com/floriankarsten/space-grotesk)

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.


## Luck wheel
Each round starts with a shared wheel spin: +15, −10, double points, normal points, +5, or half points. The room server chooses one result for everyone and applies it once to each score. Scores never drop below zero. Local challenge links use repeatable wheel results.

The library includes 36 embedded clips and 124 streamed clips, with 88 additions in More viral voices. Streamed clips depend on third-party availability.
