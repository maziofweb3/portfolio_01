I wanted an AI agent that can actually operate my Linux desktop without taking over my computer. So I built **Skydyve**, a free, open-source Linux desktop agent, MCP server, and voice HUD, and I just opened up the repository.

> **GitHub (MIT License):** [github.com/MO3-Labs/skydyve](https://github.com/MO3-Labs/skydyve) · **Install:** `curl -fsSL https://raw.githubusercontent.com/MO3-Labs/skydyve/main/install.sh | bash`
>
> **On Windows 10/11?** There is a dedicated native Windows version (**Skydyve for Windows** — precompiled zero-Python PE64 bundle, Windows UI Automation + Win32 background control, 27-tool MCP server, and native 50% B&W honeycomb HUD) at [github.com/MO3-Labs/skydyve-windows](https://github.com/MO3-Labs/skydyve-windows).

I am not going to pretend this came together cleanly on the first weekend. Half the story is what broke on real Wayland and X11 sessions, why I threw out ideas that looked good on paper, and how I ended up with a small zero-dependency Python core that respects the person sitting at the keyboard.

This post is the full breakdown of why I built Skydyve, how it works under the hood, how Live Voice Mode works now that it is shipped, the rough edges I ran into (and fixed), and how you can contribute if you live on Linux.

## Why I built it {#why-i-built-it}

Most desktop agents today treat your screen like a video game frame buffer: take a screenshot, send the image to a vision model, guess pixel coordinates, hijack your mouse, click, repeat.

As a developer trying to actually get work done, that drives me crazy.

- The second the agent runs, I cannot use my mouse or keyboard.
- Windows get raised on top of my editor and steal focus right when I am typing.
- Long text gets stuffed into my clipboard and wipes out whatever I just copied.
- Worse, Linux already exposes real structured information about windows, widgets, browser tabs, media controls, and system state. Throwing all of that away to stare at pixels never made sense to me.

I wanted something closer to a coworker with its own quiet handle on the desktop: it knows what is open, acts in the background whenever the OS allows it, stays out of my way when I am typing, tells me honestly when an app blocks background input, and lets me talk to it hands-free while my hands stay on the keyboard.

## How Skydyve sees and acts without screenshots {#how-it-works}

Skydyve exposes an MCP server (`skydyve mcp`) and a matching CLI (`skydyve`) backed by a single-instance local daemon. Instead of guessing pixels from images, it reads and drives the OS through structured interfaces in priority order.

::::steps[How Skydyve routes an action]
:::step[Tier 0: Live OS context engine]
A background world model tracks the focused window, window stack order with occlusion, bound target, dialogs, busy processes, browser events, and source health. Agents query `context` with a cursor (`since`) to read only what changed.
:::
:::step[Tier 1: Direct headless browser CDP]
Web work goes straight through Skydyve's own Chromium profile over Chrome DevTools Protocol (`--headless=new`, pure-stdlib RFC 6455 WebSocket client). It reads DOM, shadow roots, iframes, accessibility trees, console logs, and network events without ever touching your visible browser or moving your mouse.
:::
:::step[Tier 2: Zero-cursor OS IPC and AT-SPI2]
For native Linux apps, Skydyve enables accessibility trees silently (without ever launching an audio screen reader or toggling `ScreenReaderEnabled`). It lists and invokes `org.gtk.Actions`, `org.mpris.MediaPlayer2`, and AT-SPI2 semantic widgets (`click`, `fill`, `select`, `set_value`, `scroll_to`) with readback verification.
:::
:::step[Tier 3 and 4: Background placement and focus-free input]
Launching an app defaults to `placement: "below"` so it opens under your active windows. Bound input routes through AT-SPI2, then per-tab CDP, then X11/XWayland `XSendEvent` (window-relative events), never grabbing focus or clobbering the clipboard.
:::
:::step[Tier 5: Hidden Xvfb workspace and optional OCR]
When an app truly cannot run unfocused on your main desktop, `placement: "hidden"` (or `workspace: true`) spins up an isolated Xvfb desktop with its own pointer, keyboard, clipboard, and focus. Optional local OCR (`tesseract`) stays internal and only runs for visible/workspace targets whose accessibility tree is sparse.
:::
::::

One detail I care a lot about is **sequential typing**. By default, `type`, `fill`, `window_input`, and `browser fill` type character-by-character (`typeCharDelayMs: 20`) instead of silently pasting long or multi-line strings through your clipboard. Bulk paste only happens if you explicitly pass `paste: true`.

![Skydyve live CLI output showing doctor, context, and voice status](/blog/skydyve-cli-action.png)

*Real output from my machine: `skydyve doctor` reporting `gnome_bridge`, configured MCP clients, and isolated `faster-whisper`; `skydyve context` showing live source health across WM, processes, AT-SPI2, D-Bus, and browser; and `skydyve voice status`. The voice stack in this capture predates the Live Voice Mode and Piper additions covered below, so treat it as a real look at the CLI rather than a current screenshot of every voice field.*

## Background-first rules and honest Wayland limits {#background-and-wayland}

I learned quickly that pretending Linux desktop security does not exist leads to flaky hacks. Under `zOrderPolicy: "background"`:

- **Bound targets survive focus changes.** Once an agent binds `w4`, switching back to your editor or browser does not make the agent accidentally click inside your active window.
- **No silent focus stealing.** If you ask Skydyve to raise or focus a window without explicit permission (`raise: true` / `placement: "foreground"`), it refuses cleanly with `refused: "zOrderPolicy=background"`.
- **Hardware idle guard.** Whenever a foreground action *is* requested, Skydyve checks if you are actively using the mouse or keyboard and yields (`yieldedToUser: true`) instead of fighting you.
- **Native Wayland honesty.** GNOME Wayland intentionally gives no general API to inject pointer/keyboard events into an unfocused native surface. If a native Wayland window exposes neither AT-SPI2 actions/editable text nor CDP, Skydyve does not fake it or steal focus. It returns `needsForeground: true` along with `capabilities: { atspiActions, editableText, cdp, xsend }` and offers `handoff`, a hidden Xvfb workspace, or opt-in `resumeWhenIdle: true` (waits until you are idle for 10 seconds and aborts immediately if you come back).

## Live Voice Mode: ACP, local ears, local mouth {#voice-mode}

I also wanted to talk to Skydyve while coding without switching windows or stopping what I was doing. That turned into default-on **Voice Mode** with persistent mute/unmute, push-to-talk, wake word `"skydyve"`, a draggable HUD, and a persistent live connection to whatever AI agent you already use.

The core idea is that the connected agent stays the brain. Skydyve provides the ears and the mouth with free, local components:

- **Ears:** `faster-whisper` runs in an isolated `~/.local/share/skydyve/voice-venv` with a local CPU model (`base.en` by default, int8). It transcribes every utterance for wake-word gating and provides text for agents that do not accept audio. When an agent advertises audio support, Skydyve also attaches the raw `audio/wav` block.
- **Mouth:** **Piper** is the preferred local neural TTS engine. `piper-tts` is MIT licensed, runs on CPU, and works fully offline with an `en_US-lessac-medium.onnx` voice stored in `~/.local/share/skydyve/voice-models/`. Skydyve keeps `edge-tts`, AI voice APIs, and final fallbacks (`espeak-ng`, `espeak`, `spd-say`, `festival`, `flite`) behind it.
- **Transport:** Live Voice Mode opens one dedicated, persistent ACP session using `agy acp` or `opencode acp`. It runs with the same runtime, account, model, and MCP tools as your agent, but stays separate from your active text session. Messages are newline-delimited JSON-RPC over stdio.

The flow looks like this:

1. You say `"skydyve, check what is on my screen"` or press the HUD `TALK` button.
2. Local STT gates the wake word and prepares text. If the ACP agent supports audio prompts, the WAV is attached too.
3. Skydyve sends a live prompt to the persistent voice session.
4. The agent streams `agent_message_chunk` updates. Skydyve splits complete sentences and queues them into local Piper TTS sequentially, so speech starts before the full reply is finished. The HUD accumulates the same sentences in the `SKYDYVE` dialogue bay.
5. If you start speaking, press push-to-talk, or stop playback, barge-in clears queued sentences, stops the current Piper process, and sends `session/cancel` to the agent.
6. After a reply, `voiceFollowUpSeconds` (default `12`) opens a follow-up window. Your next utterance is treated as addressed to Skydyve without repeating the wake word.

Fallback order is explicit: persistent ACP live session first, then MCP sampling, then the MCP inbox/notification path, then the existing CLI bridge. ACP permission requests are denied by default (`voiceAcpPermissionPolicy: "deny"`) so a voice turn cannot silently approve shell commands or file changes. You can opt in with `"allow"` if that is what you want.

Useful commands while tuning it:

```bash
skydyve voice status
skydyve voice push-to-talk
skydyve voice configure --agent-live --acp-permission-policy deny --stt-model base.en --follow-up-seconds 12 --persist
skydyve voice configure --piper-model /path/to/voice.onnx --persist
skydyve voice configure --no-agent-live --persist
```

This is where real-world testing humbled me fast. A few bugs I hit while using it myself:

1. **Whisper heard `"Skydive"`, not `"Skydyve"`.** My first wake-word matcher only checked the literal spelling `skydyve`. Every time speech-to-text transcribed `"Hey Skydive, ..."`, Skydyve politely threw my command in the trash and said nothing. Updating `strip_wake_word()` to handle greetings, punctuation, and phonetic variants fixed it while still rejecting unrelated room chatter.
2. **Ambient noise choked the agent bridge.** Without local STT, every cough or background sound started an external agent turn, blocking the worker while my actual command waited behind it. Adding the isolated `faster-whisper` worker gave Skydyve a local wake-word gate and a latest-wins queue that drops stale intermediate noise immediately.
3. **Text-only agents got stuck with empty transcripts.** Audio-capable agents (`agy`, `gemini`, `gemini-api`, MCP `2025-03-26+`) can listen to raw `audio/wav` directly. Text-only agents (`claude`, `codex`, `opencode`, `openai-api`, older MCP clients) cannot. Skydyve negotiates delivery automatically: audio-capable agents get `audio+text` (WAV plus fast transcript hint), while text-only agents receive clean transcribed `text`.
4. **Streaming replies fought the interrupt path.** When streamed sentences started playing through the same `speak()` path as a manual reply, `speak()` called `bridge.stop()`, which set the stop event and aborted the live turn that was producing the next sentence. I split streamed playback from manual speech, added an explicit barge-in path that sends `session/cancel`, and tracked streamed utterance IDs so the final resolve updates the HUD without speaking the whole reply twice.
5. **`ffplay` exited with status `123` and silenced replies.** The audio player helper only tried the first binary it found (`ffplay`) and threw away stderr on failure. Now it falls through `ffplay`, `pw-play`, `paplay`, and `mpv`, captures stderr safely with a temp file, and never leaves a matched command silent.
6. **Negative probe caching after reinstall.** When `voice-venv` was missing at daemon startup, the daemon cached `False` permanently in memory even after reinstalling. Positive probes stay cached; negative probes expire after 10 seconds so the daemon picks up a newly installed venv without needing a manual restart.

Keeping the voice packages isolated in `uv` / `voice-venv` also meant Skydyve's core Python package stayed **zero external pip dependencies**.

## The draggable 50% B&W honeycomb HUD and full-screen mouse TUI {#hud-and-tui}

I wanted a visual indicator that actually tells me what Skydyve is hearing, thinking, and saying without covering my screen or looking like a loud dashboard.

On GNOME Shell, the Skydyve Bridge extension (v5) renders a **50%-transparent black-and-white honeycomb HUD** made of **8 separate point-top hexagons** with zero background colors and zero gradients: target/task, connected model and voice I/O state, the plain B&W 6-triangle Skydyve logo, live `YOU ▸` dictation (dashed border), mic meter, clickable `MUTE`/`TALK`/`REPLAY` buttons, `SKYDYVE ◂` talk-back (double border), and last action/mode.

The HUD is now **draggable**. Press and drag any hexagon other than the `MUTE`, `TALK`, and `REPLAY` buttons to move the whole HUD anywhere inside the monitor work area. Skydyve clamps the position to the work area, persists it through `SetPosition` into `hudX`/`hudY` settings, and restores it on reload. A click without crossing the drag threshold still collapses or expands the deck. On GNOME, updating the extension requires one logout/login so GNOME Shell reloads it. Skydyve never logs you out automatically.

![Skydyve 50% transparent B&W 8-hexagon honeycomb HUD](/blog/skydyve-hud.png)

*The expanded 8-hexagon honeycomb HUD anchored flush top-right. Dragging any non-button hexagon repositions it. Clicking a non-button hexagon without dragging collapses the deck into a single stacked hexagon showing live activity logs, while the button pills stay excluded so `MUTE`, `TALK`, and `REPLAY` never accidentally collapse it.*

![Skydyve collapsed stacked hexagon showing live activity logs](/blog/skydyve-hud-collapsed.png)

*The collapsed stacked deck view showing recent Skydyve activity logs at true 50% translucency.*

On the terminal side, both `install.sh` and `skydyve uninstall` launch a **zero-dependency full-screen, mouse-interactive TUI** built on the alternate screen buffer with SGR-1006 mouse hover/click/wheel support, row-level differential rendering inside synchronized output frames, cell-width alignment via `unicodedata`, a live option Inspector pane, and safe `suspend()`/`resume()` handling so `sudo` prompts still work cleanly. Passing `-y`, `--plain`, `--non-interactive`, or `--json-out` skips straight to script/agent-friendly output.

![Skydyve full-screen mouse-interactive terminal installer TUI](/blog/skydyve-tui-preview.png)

*The real `skydyve install` full-screen terminal UI showing live component selection, the hover-driven `DETAILS` inspector, AI agent toggles, and clickable footer buttons.*

## Try it on your Linux machine {#install}

The installer checks your machine first and installs **only what is missing**: desktop dependencies, optional `tesseract-ocr`, optional `xvfb`/`openbox`, voice audio packages (`pipewire-bin`, `ffmpeg`, `espeak-ng`), local Piper TTS plus its voice model in `~/.local/share/skydyve/voice-models/`, neural `edge-tts`, isolated `faster-whisper` STT, the `/dev/uinput` udev rule, GNOME Bridge + HUD extension, global `SKILL.md` files, and `skydyve mcp` registration across detected AI clients.

::::tabs[Install Skydyve]
:::tab[One-line install]
```bash
curl -fsSL https://raw.githubusercontent.com/MO3-Labs/skydyve/main/install.sh | bash
```
For scripted or agent-friendly runs, add `-y` (or `--non-interactive`):
```bash
curl -fsSL https://raw.githubusercontent.com/MO3-Labs/skydyve/main/install.sh | bash -s -- -y
```
:::
:::tab[Local checkout]
```bash
git clone https://github.com/MO3-Labs/skydyve.git
cd skydyve
./install.sh
```
Skip optional voice extras with `--no-voice-deps`, OCR with `--no-ocr-deps`, or the GNOME extension with `--no-extension`.
:::
:::tab[Verify setup]
```bash
skydyve doctor
skydyve status
skydyve voice status
skydyve mcp-setup --check
```
If you are on GNOME Wayland, log out and back in once after install so GNOME Shell loads the `skydyve-bridge@mo3-labs` extension and honeycomb HUD.
:::
:::tab[Windows 10/11]
Using Windows instead of Linux? Grab the native Windows version at [github.com/MO3-Labs/skydyve-windows](https://github.com/MO3-Labs/skydyve-windows) (precompiled PE64 binaries, no Python required):
```powershell
irm https://raw.githubusercontent.com/MO3-Labs/skydyve-windows/main/install.ps1 | iex
```
Or download `skydyve-win64.zip` directly from [GitHub Releases](https://github.com/MO3-Labs/skydyve-windows/releases).
:::
::::

Once installed, `skydyve mcp` is wired into detected configs for Gemini CLI, Antigravity CLI/App/IDE, Claude Code, Cursor, OpenCode, and Codex, plus global `SKILL.md` files so agents know to prefer MCP tools first and respect background safety.

## Open source and how to contribute {#open-source}

Skydyve is public under the **MIT License** (`Copyright (c) 2026 maziofweb3 (MO3 Labs)`). I want the project to be easy to join even if you have never contributed to a Linux desktop agent before.

- **Repo:** [github.com/MO3-Labs/skydyve](https://github.com/MO3-Labs/skydyve)
- **Windows repo:** [github.com/MO3-Labs/skydyve-windows](https://github.com/MO3-Labs/skydyve-windows)
- **Contributing guide:** [CONTRIBUTING.md](https://github.com/MO3-Labs/skydyve/blob/main/CONTRIBUTING.md)
- **Code of Conduct:** [CODE_OF_CONDUCT.md](https://github.com/MO3-Labs/skydyve/blob/main/CODE_OF_CONDUCT.md)
- **Templates:** [Issue templates](https://github.com/MO3-Labs/skydyve/tree/main/.github/ISSUE_TEMPLATE) and [PR template](https://github.com/MO3-Labs/skydyve/blob/main/.github/PULL_REQUEST_TEMPLATE.md)
- **Good first issues:** [open starter issues](https://github.com/MO3-Labs/skydyve/issues?q=is%3Aissue+is%3Aopen+label%3A%22good+first+issue%22)

The unit test suite runs with pure Python stdlib (`python3 -m unittest discover -s tests`) and currently has **263 passing tests**, alongside `bash -n install.sh` and `node --check` for the GNOME extension. Tests keep daemon, registry, voice, and overlay state inside temporary directories so running them does not mutate your live `~/.local/share/skydyve/`.

### Five concrete starter issues

These are open on the repo with the `good first issue` label and clear acceptance criteria:

1. [Malformed JSON and reconnect backoff tests for the ACP client](https://github.com/MO3-Labs/skydyve/issues/1): harden `skydyve/acp_client.py` against noisy or crashing ACP processes.
2. [Add a `voice models` action for installed local STT/TTS models](https://github.com/MO3-Labs/skydyve/issues/2): inspect Piper `.onnx` files and the isolated faster-whisper environment.
3. [Document HUD and window-manager behavior for KDE, Sway, Hyprland, and XFCE](https://github.com/MO3-Labs/skydyve/issues/3): build a truthful desktop support matrix and document the overlay D-Bus interface.
4. [Add a Piper voice selector to the installer and doctor output](https://github.com/MO3-Labs/skydyve/issues/4): support choosing another Piper voice while keeping the current default.
5. [Support configurable wake-word phonetic aliases for non-English users](https://github.com/MO3-Labs/skydyve/issues/5): make Voice Mode usable without repeating an English wake word.

### How a contribution fits together

The module map is intentionally small:

- `skydyve/tools.py`: MCP/CLI tool schemas, engine, focus-free input router, target binding.
- `skydyve/context/`: live OS context engine, delta events, occlusion, source health.
- `skydyve/browser_cdp.py`: headless Chromium CDP client with DOM, AX, events, and sequential typing.
- `skydyve/voice.py`, `skydyve/voice_bridge.py`, `skydyve/acp_client.py`, `skydyve/_stt_worker.py`: voice capture, VAD, wake-word matching, Piper/edge-tts TTS, ACP live sessions, and isolated faster-whisper.
- `skydyve/installer.py`, `skydyve/tui.py`, `install.sh`: machine-aware dependency install, voice model setup, and full-screen TUI.
- `skydyve/extension/skydyve-bridge@mo3-labs/`: GNOME Shell bridge extension, draggable honeycomb HUD, and overlay actions.
- `skydyve/wm/`, `skydyve/backends/`, `skydyve/a11y/`: window-manager providers, input backends, and AT-SPI2 semantics.
- `tests/`: pure stdlib `unittest` coverage that runs against isolated temporary state.

A good PR is focused on one problem, respects background-first and honest capability rules, includes or updates tests, and runs the verification checks:

```bash
python3 -m unittest discover -s tests
bash -n install.sh
node --check skydyve/extension/skydyve-bridge@mo3-labs/*.js
python3 -m compileall -q skydyve/
```

Other areas where PRs help a lot right now:

- **More desktop environments and HUDs:** deeper KDE Plasma (KWin), Sway, Hyprland, and XFCE support in `skydyve/wm/`, plus lightweight HUD overlays for non-GNOME compositors.
- **App-specific background adapters:** clean semantic adapters for Electron, GTK4/libadwaita, Qt6, LibreOffice, and terminal apps where Wayland accessibility trees are sparse.
- **Voice engines and wake-word profiles:** pluggable local STT/TTS engines, more Piper voices, and customizable non-English phonetic wake words in `skydyve/voice.py` and `skydyve/acp_client.py`.
- **Linux packaging and distro testing:** AUR `PKGBUILD`, Fedora COPR, Debian `.deb`, Nix flake, and testing `install.sh` plus `skydyve doctor` across Fedora, Arch, Debian, Pop!_OS, and NixOS.

If you break something on your distro or build a neat workflow with Skydyve, open an issue or send a PR. You can also ping me on X at `@tweetSomto`.
