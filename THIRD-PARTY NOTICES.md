# Third-party notices — Crown of Cinders v0.6.0

## TimGM6mb General MIDI SoundFont

The four soundtrack files in `assets/audio/` were rendered locally using FluidSynth with the TimGM6mb General MIDI SoundFont by Tim Brechbill and David Bolton.

The SoundFont is distributed upstream under the GNU General Public License, version 2 (GPL-2.0). The SoundFont binary itself is **not included** in this project ZIP. The full GPL-2.0 text is included at `LICENSES/GPL-2.0.txt` for reference. The Debian package copyright notice records that some samples were created by Tim Brechbill and that other samples are public domain or under the GPL, and attributes the 2010 work to David Bolton.

Upstream provenance recorded by the distribution package:
- https://github.com/musescore/musescore-old/commit/90c33ef9d87b3f5ff92efd3b07d89eb455fb1fef
- https://musescore.org/en/node/1463#comment-9168

The music arrangements and MIDI composition choices for this project were created specifically for Crown of Cinders and rendered locally. They are not represented as commissioned studio recordings. This project includes only the rendered OGG audio, not the SoundFont file or FluidSynth library.

## Runtime dependencies

The game itself uses browser-native HTML, CSS, JavaScript, SVG, and Python 3's standard library. It does not bundle FluidSynth or require the SoundFont at runtime; the pre-rendered OGG files are played by the browser's native audio element.


## Pixel-art assets

The sixteen PNG images in `assets/sprites/` were generated specifically for the Crown of Cinders v0.6.0 project using an image-generation model. They were cropped from a single 4×4 source sheet, placed on transparent 128×128 canvases, and downsampled with nearest-neighbor scaling for pixel-art presentation. No third-party game sprite pack is bundled in these files.

## Progressive Web App support

The manifest, service worker, and app icons are project files. The game does not use an external analytics or game-service SDK.
