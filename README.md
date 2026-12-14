# Zotero → audio.cpp Read Aloud

[中文说明 (Chinese)](README-CN.md)

A Zotero plugin that reads the text selected in the Zotero reader aloud (written for PDFs; EPUB and web snapshots are untested) with a
text-to-speech model served by a local [audio.cpp](https://github.com/0xShug0/audio.cpp) server (`audiocpp_server`).
The audio plays while the server generates it. The default model is Ming-3.0-tts-0.5B with its built-in US English
female voice `US_Emma`.

- **Read aloud with audio.cpp**: a button in the popup that appears when text is selected, and the same item in the
  right-click menu of a selection. A new reading stops the current one.
- **Stop audio.cpp reading**: in the reader's right-click menu while a reading plays.
- **Settings**: Zotero **Edit → Settings → audio.cpp Read Aloud** sets the server address, the text-to-speech model
  (chosen from the server's model list) and the model's request options.

## How it works

1. The plugin posts `{"model", "input", "response_format": "pcm", "stream_format": "audio", "options"}` to
   `/v1/audio/speech`. It sends neither `instructions` nor `speed`, which Ming does not accept.
2. The server streams raw 16-bit mono PCM (Pulse-Code Modulation) while it generates; the plugin turns each received
   block into an audio buffer of the Web Audio API and schedules it right after the previous one.
3. Raw PCM carries no sample rate. Whenever the server, the model or the options change, the settings pane
   synthesizes "Hello." as a WAV file with those settings and stores the sample rate from its header.

## Requirements

| Component | Requirement |
|---|---|
| Zotero | 8, 9, 10 or 11 |
| audio.cpp | A running `audiocpp_server` started with `--mode streaming` and at least one text-to-speech model |
| Building the plugin | [`uv`](https://docs.astral.sh/uv/) and Python 3.10 or later (standard library only) |

## Releases and automatic updates

Every push to `main` runs [.github/workflows/release.yml](.github/workflows/release.yml). If no release exists yet
for the version in `addon/manifest.json`, the workflow builds the `.xpi` and `update.json` with `scripts/build.py`
and publishes them as release `v<version>`. Zotero reads `update.json` from the latest release, so raising the
version in `addon/manifest.json` and pushing is enough to deliver an update. Download the plugin from
[Releases](https://github.com/gulubao/zotero-audiocpp-reader/releases).

See [INSTALL.md](INSTALL.md) to install and [RUN.md](RUN.md) to use and configure the plugin.
