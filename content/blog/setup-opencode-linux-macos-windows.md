I'll be honest with you before we start: I used an AI coding agent to help put this guide together and speed up the boring parts. The first draft, some of the command explanations, and the troubleshooting list started with AI. Then I installed everything on my own machine, ran the commands, and rewrote the thing so it sounds like me. OpenCode ships updates pretty often, so if a flag looks different in a future version, trust [opencode.ai/docs](https://opencode.ai/docs) over this post.

I'm running OpenCode v2.6.6 at the moment. Here's how I got there on Linux, plus the macOS and Windows routes I checked against the docs.

![OpenCode documentation home page with the one-line install command](/blog/opencode-docs-install.png)

*The Intro page on the OpenCode docs. That curl command is still the fastest way in.*

## What you actually need

Nothing crazy. Any 64-bit x64 or ARM64 machine running Linux, macOS, or Windows will do.

There are a few small catches worth knowing before you download:

- On x64 CPUs, you need SSE4.2 and POPCNT. If you're on Intel Nehalem (the first Core i3/i5/i7 line) or AMD Bulldozer or newer, you're fine. The installer checks for AVX2 and quietly picks a `baseline` build if your CPU doesn't have it.
- Use a modern terminal with truecolor support. I like Ghostty, WezTerm, Alacritty, Kitty, and Windows Terminal. The old Windows console looks rough with a TUI.
- If you install through npm, bun, pnpm, or yarn, make sure you have Node.js 22 or newer. The npm package runs a postinstall script to grab the right native binary for your platform.

## Install OpenCode

The install path depends on your machine. Pick your platform below and the steps for that OS will show up. You can switch tabs at any time.

::::tabs[Choose your operating system]
:::tab[Linux]

This is what I used:

```bash
curl -fsSL https://opencode.ai/v2/install | bash
```

It downloads the right native binary for your architecture and verifies it. The binary usually lands in `~/.opencode/bin`. If `opencode` isn't found afterwards, add that folder to your `PATH` and reload your shell:

```bash
export PATH="$HOME/.opencode/bin:$PATH"
opencode --version
```

If you'd rather use a package manager, these all work too:

```bash
# Arch Linux (AUR)
paru -S opencode-beta

# npm
npm install -g @opencode/cli

# bun / pnpm / yarn
bun install -g --trust @opencode/cli
pnpm add -g --allow-build=@opencode/cli @opencode/cli
yarn global add @opencode/cli

# mise (needs mise 2026.10.9 or newer)
mise use -g opencode

# Homebrew on Linux
brew install anomalyco/tap/opencode-v2
```

There are standalone tar.gz downloads on the Linux section of the [installation docs](https://opencode.ai/docs/) if you prefer doing it manually. Pick glibc or musl, ARM64 or x64, extract it, and drop the binary somewhere on your `PATH`.

:::

:::tab[macOS]

The same install script works on macOS:

```bash
curl -fsSL https://opencode.ai/v2/install | bash
```

Or use Homebrew. Homebrew handles the Apple silicon vs Intel choice for you:

```bash
brew install anomalyco/tap/opencode-v2
```

If you're more comfortable with npm or another JS package manager, the commands are the same as Linux:

```bash
npm install -g @opencode/cli
opencode --version
```

There's also OpenCode Desktop if you'd rather have a graphical app. Grab the Apple silicon or Intel build from the [downloads page](https://opencode.ai/docs/) or install the `.dmg` directly. One thing to note: Intel Macs need AVX (Sandy Bridge or newer), and the installer falls back to a baseline build when AVX2 isn't available.

If macOS refuses to open the binary, go to **System Settings → Privacy & Security** and allow it. Or just install through Homebrew and skip that headache.

:::

:::tab[Windows]

Windows is the one place where package managers are **not supported** for the CLI. You have two official options, plus WSL if you're already using it.

### Option A: Standalone CLI binary

1. Open the [OpenCode docs](https://opencode.ai/docs/) and download the standalone CLI zip for Windows:
   - `opencode-windows-x64.zip` for most Intel and AMD machines
   - `opencode-windows-x64-baseline.zip` if your CPU doesn't support AVX2
   - `opencode-windows-arm64.zip` for ARM devices
2. Extract the zip somewhere permanent. I'd use `C:\Users\<you>\.opencode\bin`.
3. Add that folder to your user `PATH`. In PowerShell:

```powershell
$bin = "$env:USERPROFILE\.opencode\bin"
[Environment]::SetEnvironmentVariable(
  "Path",
  [Environment]::GetEnvironmentVariable("Path", "User") + ";$bin",
  "User"
)
```

4. Open a new PowerShell window and check it worked:

```powershell
opencode --version
```

### Option B: OpenCode Desktop

Download the Windows Desktop installer (`opencode-desktop-win-x64.exe` or the ARM64 build) from the [downloads page](https://opencode.ai/docs/) and run it. The agent and the GUI are bundled together, so there's no `PATH` setup to worry about.

### Option C: WSL

If you already use WSL2, just treat it like a Linux machine. Open your WSL terminal and run the Linux script:

```bash
curl -fsSL https://opencode.ai/v2/install | bash
```

This is my pick if you mostly work from the command line. One warning: browser automation and desktop integrations should be set up inside WSL too, not on the Windows side.

:::
::::

## First run

Open a terminal, `cd` into a project, and start it:

```bash
cd ~/projects/my-app
opencode
```

You can also point it at a folder without moving into it first:

```bash
opencode ~/projects/my-app
```

A few commands I use constantly inside the TUI:

- `/connect` connects a model provider. It supports OpenCode Console, Anthropic, OpenAI, OpenRouter, and a bunch of others.
- `/models` lets you pick a model for the current session.
- After that, just type what you want in plain English. The agent reads files, edits code, and runs commands, but it asks for permission before the actions that need approval.

If you want something lighter than the full TUI, try:

```bash
opencode mini
```

And for scripts or CI, there's a one-shot mode:

```bash
opencode run "Explain this repository"
opencode run --model opencode/deepseek-v4.1-flash-free "Summarize the README"
```

Here's the CLI version and the lighter first-run modes on my machine:

![Terminal showing opencode version plus the mini and run modes](/blog/terminal-first-run.png)

*`opencode --version`, then the `opencode mini` and `opencode run` options on my machine.*

## Project configuration

I like keeping project settings in a file called `opencode.jsonc` at the root of the repo:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "model": "opencode/deepseek-v4.1-flash-free"
}
```

That `$schema` line is worth keeping. It gives you autocomplete and validation in VS Code and similar editors.

![OpenCode Config documentation showing opencode.jsonc format](/blog/opencode-docs-config.png)

*The docs show the same `opencode.jsonc` format, plus the platform-specific global config locations.*

If you want a setting to apply to every project, put it in the global config file instead:

::::tabs[Global config location]
:::tab[Linux / macOS]

`~/.config/opencode/opencode.jsonc`

:::

:::tab[Windows]

`%APPDATA%\opencode\opencode.jsonc`

:::
::::

OpenCode merges config from the system directory, the global file, and your project files, with the more specific file winning. It also looks for `.opencode/opencode.jsonc` inside a project.

## Updating and removing OpenCode

Updating depends on how you installed it. Pick the tab that matches your setup:

::::tabs[Choose your update method]
:::tab[Install script]

```bash
opencode upgrade
```

:::

:::tab[Homebrew]

```bash
brew upgrade opencode-v2
```

:::

:::tab[npm / bun / pnpm / yarn]

```bash
npm install -g @opencode/cli@latest
```

:::
::::

If you want to remove the CLI but keep your sessions and config:

```bash
opencode uninstall
```

And if you ever need to know where OpenCode is storing its files:

```bash
opencode debug paths
```

## Things that tripped me up

- **`opencode: command not found`**: the install folder isn't on your `PATH`. Add `~/.opencode/bin` (or wherever the Windows binary lives) to your shell profile or user `PATH`, then open a new terminal.
- **CPU not supported**: you're probably on a very old x64 processor or need the baseline build. Grab the `baseline` standalone download, or let the install script pick it for you.
- **TUI colors look awful**: switch to a truecolor terminal. On Windows, Windows Terminal is much better than the legacy console.
- **No provider showing up**: run `/connect` first, or set `OPENCODE_API_KEY` or another provider key. The free `opencode/*` models need an OpenCode Console account, which I cover in my other post.
- **Config changes aren't picked up**: restart the TUI or run `opencode reload`.

That's really it. Once `opencode` starts, the next thing you'll want is a model. I wrote a separate post on [using the free OpenCode models and connecting OpenCode to your real browser with the browse CLI](/blog/free-models-and-browse-cli), which is the setup I actually run every day.
