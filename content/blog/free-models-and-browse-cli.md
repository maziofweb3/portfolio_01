I run OpenCode with a free model and a browser tool called `browse`. It lets my agent open tabs in my actual Chrome, read pages, click things, and hand the tab back to me when it hits a login or a CAPTCHA. This post is the exact setup I use.

Since I promised to be transparent in my last post: I used an AI agent to help research and draft this guide quickly. I tested the commands on my own machine and rewrote it in my own words. Free model availability changes a lot, so run `opencode models` yourself and trust what you see. Also skim the [OpenCode docs](https://opencode.ai/docs/models/) before sending anything private to a free model.

## Part 1: Using free models in OpenCode

OpenCode pulls models from several providers. The `opencode/*` provider (OpenCode Console) has a rotating list of **free models** that don't need an API key or a credit card. They're previews while the OpenCode team collects feedback, so don't build a whole company around one model name sticking around forever.

### 1. Sign in to OpenCode Console

Start OpenCode inside a project:

```bash
opencode
```

Then run this inside the TUI:

```text
/connect
```

Pick **OpenCode** and sign in with your OpenCode account. You can run `/connect` again later whenever you want to add Anthropic, OpenAI, OpenRouter, Google, or a local Ollama server.

If you don't feel like opening the TUI, do it from the CLI:

```bash
opencode auth login opencode
```

Or just run `opencode auth login` and pick OpenCode from the interactive list. Your credentials and OAuth tokens are saved in OpenCode's local SQLite database. You can manage them with `opencode auth list`, `opencode auth switch`, and `opencode auth logout`.

### 2. Pick a free model

Inside the TUI, run:

```text
/models
```

Look for anything under the `opencode/` provider. Most of them have a `free` suffix, and `big-pickle` is a free preview too. This is the current list on my machine:

```text
opencode/deepseek-v4.1-flash-free
opencode/big-pickle
opencode/flint-v1.1-free
opencode/hy4-flash-free
opencode/iceman-free
opencode/mimo-v2.6-flash-free
opencode/muse-ember-1.1-free
opencode/nemotron-3.5-lightning-free
opencode/nemotron-3.5-super-vl-free
```

![Free models section of the OpenCode Models documentation](/blog/opencode-docs-free-models.png)

*The Free models section of the Models docs: free means an `opencode` or `opencode-go` model with no input price, and signed-out sessions hide the `opencode` provider.*

![Terminal listing the nine free opencode models](/blog/terminal-free-models.png)

*The nine free models I saw when I ran `opencode models | grep '^opencode/'`.*

In OpenCode terms, "free" means an `opencode` or `opencode-go` model with **no input price**. They're temporary previews, so check each provider's data policy if you're working with sensitive code or private data. Some free models may keep data for feedback, while others say they have zero retention. Better to read than guess.

One quirk: if you're signed out, the `opencode` provider stays hidden until you connect an OpenCode Console account or set `OPENCODE_API_KEY`.

### 3. Make a free model the default

I put my default model in `opencode.jsonc` at the project root:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "model": "opencode/deepseek-v4.1-flash-free"
}
```

If I only want a free model for one scripted run, I pass it on the command line instead of touching config:

```bash
opencode run --model opencode/deepseek-v4.1-flash-free "Refactor the auth middleware"
```

And if I just want to switch models for the current session, `/models` in the TUI is enough. It won't rewrite your config file.

### Hiding free models

If free models annoy you and you'd rather not see them at all, set an environment variable when starting the server:

```bash
OPENCODE_DISABLE_FREE_MODELS=1 opencode serve
```

For the shared background service:

```bash
opencode service set env OPENCODE_DISABLE_FREE_MODELS 1
opencode service unset env OPENCODE_DISABLE_FREE_MODELS
```

### Other cheap options

- **Local models**: install Ollama or LM Studio. OpenCode finds models from `http://127.0.0.1:11434` or `http://127.0.0.1:1234` automatically. Pick one as `ollama/<model>` or `lmstudio/<model>`.
- **Free tiers from other providers**: connect the providers you already use with `/connect` or `opencode auth login <provider>`.
- **OpenCode Go**: a $10/month plan with included usage if the free previews aren't enough for your workload.

## Part 2: Controlling your real browser with the browse CLI

This is the part that makes OpenCode genuinely useful for me. The `browse` CLI (package `@opencode/browse`) is an MCP server that connects your agent to **your real browser**: your tabs, logins, cookies, extensions, the whole thing.

The agent opens tabs in the background, reads a compact page outline, clicks, types, uploads files, takes screenshots, grabs network traffic, and reads console logs. When it hits something it shouldn't do for you, like a login, 2FA prompt, payment, or CAPTCHA, it hands the tab over and you take it from there.

It works with Chrome, Edge, Brave, Arc, Helium, Vivaldi, Opera, and Chromium through an extension. Firefox-family browsers are in beta.

![OpenCode Browse product page showing an agent using a browser](/blog/browse-product-page.png)

*The Browse product page gives a good idea of what it looks like when the agent has control of a foreground tab.*

### 1. Install browse

Pick the tab that matches your setup:

::::tabs[Choose your install route]
:::tab[macOS / Linux]

```bash
curl -fsSL https://opencode.ai/browse/install | bash
```

:::

:::tab[Windows]

```powershell
irm https://opencode.ai/browse/install.ps1 | iex
```

:::

:::tab[npm / bun]

You can install it through a package manager and then run `browse install`:

```bash
# npm
npm install -g @opencode/browse && browse install

# bun
bun add -g @opencode/browse && browse install
```

:::
::::

Or install the extension from the [Chrome Web Store](https://chromewebstore.google.com/detail/mfnicocicmmlkpjnaffgihfjhdgjkdjg) first and let it walk you through the CLI setup.

The install script puts `browse` in `~/.local/bin/browse` (`%USERPROFILE%\.local\bin\browse.exe` on Windows) and adds it to your `PATH`. Check it:

```bash
browse --version
browse status
```

### 2. Wire browse into OpenCode

This command does the annoying part for you:

```bash
browse install -a opencode
```

It does three things:

1. Installs `browse` if it's missing and updates your `PATH`.
2. Adds the browse MCP server to `~/.config/opencode/opencode.json` under `mcp.servers.browse`, pointing at your local `browse` binary with the `mcp` argument.
3. Asks you to install the Chrome extension if needed and pair it.

If you want to do the config by hand, use `browse install --agent none` and it will print the MCP entry. Mine looks like this:

```json
{
  "mcp": {
    "servers": {
      "browse": {
        "type": "local",
        "command": ["/home/you/.local/bin/browse", "mcp"],
        "cwd": "/home/you",
        "pool": true
      }
    }
  }
}
```

If pairing doesn't happen automatically, run `browse pair`, open **Extensions → browse → Options**, paste the one-time code into the pairing box, and click **Connect**.

### 3. Restart OpenCode and check it

Restart OpenCode so it picks up the new MCP server. Then run:

```bash
opencode mcp list
```

You should see `browse` with a green check and `connected`. You can also check the relay and browser separately:

```bash
browse status
```

Here's what mine looks like when everything is healthy:

![Terminal showing browse status with relay running and extension connected](/blog/terminal-browse.png)

*`browse --version`, `browse status`, and `opencode mcp list` after pairing Chrome.*

The important lines are `Relay: running at http://127.0.0.1:19988` and `Extension: connected`. After that, ask your agent something simple, like:

> Open news.ycombinator.com and tell me the top story.

Your agent will call browse, open a background tab, read a compact snapshot, and answer. The first time I tried this I laughed a little, because it opened the tab in a collapsed group and didn't touch what I was working on.

### Using browse from the terminal

You don't need an agent to use it. Everything the agent can do is available as a CLI command:

```bash
# Check relay, extension, and paired browsers
browse status

# Open a new background tab; the returned "tab" id is your handle
browse navigate https://example.com

# Read a compact outline of the page with refs like e12
browse snapshot --tab 12

# Click, fill, press keys, select options, scroll
browse click e12 --tab 12
browse fill e5 "hello@example.com" --tab 12
browse press Enter --tab 12
browse select e9 "Option label" --tab 12
browse scroll --tab 12 --deltaY 800

# Run JavaScript in the page
browse eval "document.title" --tab 12

# Take a screenshot
browse screenshot --tab 12 --fullPage

# Capture network traffic or console messages
browse network --action start --tab 12
browse network --action stop --tab 12
browse console --action start --tab 12
browse console --action read --tab 12

# Script a multi-step flow with the Playwright-style execute mode
browse execute --code 'await page.goto("https://example.com"); return await page.title()'

# See everything else
browse tools
browse navigate --help
```

Every action takes a tab id. `navigate` gives you one, and you pass it to `snapshot`, `click`, `fill`, and the rest. Tabs opened by the agent are kept out of your way and close after idling for about 10 minutes. You can also name a tab with `browse tabs --action new --id work-mail` and reuse it.

### Handing the browser back to yourself

When the agent hits a login screen, 2FA prompt, passkey, payment confirmation, or CAPTCHA, it calls `browse handoff`. The tab comes to the front with a small card showing the site origin. You do the human bit, click **Continue**, and the agent carries on. Ctrl+C (or Cmd+C) in the terminal and right-click copy still work as usual, and the agent's tabs stay separate from your normal tabs.

### Security stuff worth reading

Because `browse` drives the browser you're already signed in to, treat it with some respect:

- The relay only listens on `127.0.0.1`, port `19988`, or the next free port in `19990–19997`. Requests need a local token stored in `~/.local/share/browse/relay-token`.
- Pairing codes are single-use and expire after 10 minutes. You only pair each browser once.
- Agents only control tabs they opened or tabs you explicitly lend them with the toolbar button. Other tabs stay private unless you share them.
- Use `allowedOrigins` and `readOnly` tab options when you want to restrict an agent to one site or stop it from making changes.
- `execute` scripts run in a sandbox without Node, network, or filesystem access beyond the allowed file roots, but they still run with your browser session. Only run agents you trust.
- Don't have banking, password manager, or other sensitive tabs open while an agent is working unless you actually intend to lend them.
- Only use `browse set hostname 0.0.0.0` or `browse install --remote` over a private encrypted network like Tailscale or WireGuard. Never on the open internet.

### Troubleshooting

- **Agent says browse tools are missing**: restart OpenCode after `browse install`. MCP servers load at startup.
- **Extension not connected**: run `browse status`, then `browse pair` and enter the code in the extension options. Make sure the extension is enabled and the browser is open.
- **Port conflict**: browse picks another port in `19990–19997` automatically. If something else is squatting on a port, check `browse status` or set `OPENCODE_BROWSER_PORT`.
- **Firefox**: install the OpenCode Browse add-on from Mozilla Add-ons or run `browse firefox` for WebDriver BiDi. Chromium with the extension has the most features.
- **Updates**: browse updates itself in the background, or you can run `browse update`. Restart OpenCode afterwards so the MCP server matches the relay.
- **Uninstall**: run `browse uninstall`, then remove the extension from your browser.

## Putting it all together

If you want the same setup I'm running:

1. Install OpenCode with the curl script, Homebrew, or the standalone Windows binary.
2. Run `opencode`, use `/connect` to sign in to OpenCode Console, then `/models` to pick a free model like `opencode/deepseek-v4.1-flash-free`.
3. Run `browse install -a opencode`, install the Chrome extension, pair it, and restart OpenCode.
4. Ask the agent to browse a site, fill in a form, or check some docs. When it needs a human step, it'll hand the tab back.

That's a capable coding agent plus a browser operator running on your machine without paying for API credits. If you get stuck on the OpenCode install itself, I wrote a separate [Linux, macOS, and Windows setup guide](/blog/setup-opencode-linux-macos-windows) that goes through the install steps and config file locations.
