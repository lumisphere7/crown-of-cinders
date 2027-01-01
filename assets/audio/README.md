# Crown of Cinders — soundtrack assets

Version: 0.6.0

The game ships four local OGG Vorbis music cues:

| File | Role | Approximate length |
|---|---|---:|
| `exploration.ogg` | Main exploration / early-world ambience | 3:20 |
| `combat.ogg` | Battle cue | 1:17 |
| `mystery.ogg` | Later-region mystery cue | 1:49 |
| `quiet.ogg` | Rest / quieter travel moments | 1:56 |

The arrangements were created specifically for this project and rendered locally through FluidSynth using the TimGM6mb General MIDI SoundFont. They use a sampled, orchestral-style palette (strings, low strings, flute, harp, choir and, in the battle cue, brass/percussion). These are original project arrangements, but they are **not** commissioned studio recordings or a commercial soundtrack production.

The TimGM6mb SoundFont itself is not bundled in this game ZIP. Its upstream attribution and GPL-2.0 license information are recorded in `../../LICENSES/GPL-2.0.txt` and the project-level `THIRD-PARTY NOTICES.md`. The bundled OGG files are rendered outputs; this notice is provided to preserve the soundfont attribution and license provenance.

Playback is local and does not require an internet connection. The game starts audio after the first player interaction because modern browsers generally block autoplay before a user gesture. The master volume is adjustable in Settings and is saved with the browser's local game settings.
