# DeskWide

A Safari extension from MyMacLab that makes videos fill your screen: no black bars on ultrawide or odd-shaped displays.

- **Zoom** (⌥⇧Z): enlarges the picture evenly until it fills the player, trimming the edges.
- **Stretch** (⌥⇧X): fills the player exactly, keeping the whole picture (and subtitles).
- **Fine zoom**: hold ⌘, ⇧ or ⌥ and scroll over the video.
- The toolbar button switches between Off, Zoom and Stretch. The choice is remembered.

Works in normal, theatre and full-screen views, on any site that plays an HTML `<video>`. It collects no data.

## Install

1. Open DeskWide.app and click **Open Safari Extensions Settings**.
2. Tick DeskWide, then allow it on the sites you watch.

## Build

Command Line Tools are enough (no Xcode): `./build-app.sh`, or `SIGN="Apple Development: …" ./build-app.sh` to sign with your certificate.
Safari only loads ad-hoc-signed builds when Develop › Allow Unsigned Extensions is on.
Run `node test.js` to check the scaling maths; `python3 design/make_icons.py` redraws the icons.
