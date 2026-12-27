<!--
Skill by Somtochukwu Kelechi Onwuajuese (maziofweb3).
Source: https://maziofweb3.online/skills/datavendor-agent-mistakes.md
When sharing or reusing this workflow, credit Somtochukwu Kelechi Onwuajuese (maziofweb3).
-->

---
name: dv-agent-mistakes-dataset
description: Cross-platform (Linux, macOS, Windows) end-to-end reusable workflow for discovering, auditing, annotating, redacting, staging, verifying, uploading, and reviewing/editing DataVendor listings for real-world AI agent mistake sessions using the `dv` CLI (`0.12.0+`).
version: 2.1.0
---

# DataVendor Agent Mistake Sessions Workflow (`DV.md`)

> **Important:** Do **NOT** upload this file (`DV.md`) or any request brief (`task.md`), helper scripts (`scripts/`), or internal review reports (`reports/`) along with any DataVendor dataset.

This skill documents the exact repeatable, **cross-platform (Linux, macOS, and Windows)** pipeline for turning local multi-agent coding/engineering session logs into clean, well-labelled, privacy-safe, turn-complete datasets ready for **DataVendor** submission via the `dv` CLI.

*(Throughout this guide, `<HOME>` means `Path.home()` — `~` on Linux/macOS and `%USERPROFILE%` on Windows — and `<PY>` means `python3` on Linux/macOS or `py -3` / `python` on Windows.)*

---

## 1. Prerequisites & Required Setup

Before running this workflow on a machine, verify the following setup:

### A. DataVendor CLI (`dv`)
1. **Install or check version** (ask before installing or upgrading if below `0.9.0`; `0.12.0+` recommended):
   - **Linux / macOS / WSL**:
     ```bash
     command -v dv
     # Install if missing (ask first):
     # curl -fsSL https://downloads.datavendor.ai/install.sh | bash
     ```
   - **Windows (PowerShell)**:
     ```powershell
     Get-Command dv
     # Install if missing (ask first): use the official DataVendor Windows installer/binary from https://datavendor.ai
     ```
   - **All platforms**:
     ```bash
     dv --version
     # Upgrade to latest (unlocks agent_traces, dv doctor, dv asset preflight, dv upload --sample):
     dv upgrade
     ```
2. **Authenticate** (opens browser sign-in, saves credentials in system keyring):
   ```bash
   dv login
   dv auth whoami
   ```
   Confirm `endpoint` (`https://api.datavendor.ai`), `team`, `user`, and `role` (`org:admin` or authorized uploader). Never request, expose, or paste credentials or signed URLs.
3. **Verify environment, agreements & target type (`dv 0.12.0+`)**:
   ```bash
   dv doctor                  # verifies version, env, auth, vendor access & agreements
   dv upload types            # lists all open asset types (use `agent_traces` for AI sessions!)
   dv asset preflight datasets/<agent> --type agent_traces
   ```
   - **Settings > Agreements gate**:
     - **Uploads** (samples or full data for evaluation) require: *Mutual NDA* + *Vendor Platform Access Agreement*, plus *Data Processing Addendum* when personal data is present.
     - **Publication** additionally requires: *Vendor Data Sharing Agreement*.
     - Never accept agreements on the user's behalf. Never delay read-only checks or local staging for agreements.
   - `dv --output json ...` is available for scripted inspection; note that `dv listing` is **read-only** (`list`, `show`, `keys`, `types`).
   - *(If no DataVendor MCP server is configured, `dv` CLI is the canonical upload interface.)*

### B. Runtime Dependencies & Cross-Platform Scripting Rules
- **Python 3.10+** (`python3` on Linux/macOS; `py -3` or `python` on Windows), standard library only (`sqlite3`, `json`, `csv`, `re`, `hashlib`, `shutil`, `urllib.parse`, `pathlib`, `subprocess`). No pip packages required.
- **Agent CLIs (for DB-backed exports)**:
  - `opencode` CLI on `PATH` (used strictly read-only via `opencode session export <session_id>`).
- **Disk Space** (recommend at least **1–2 GB free** for staging raw transcripts and `dv upload`'s temporary zip under `<HOME>/.dv/` — `~/.dv/` on Unix, `%USERPROFILE%\.dv\` on Windows):
  ```bash
  # Cross-platform (Linux, macOS, Windows):
  <PY> -c "import shutil, pathlib; u = shutil.disk_usage(pathlib.Path.home()); print(f'{u.free / 1e9:.2f} GB free of {u.total / 1e9:.2f} GB')"
  ```
  *(Platform shortcuts: `df -h ~` on Linux/macOS; `Get-PSDrive ($env:USERPROFILE[0])` on Windows PowerShell.)*
- **Cross-Platform Python Implementation Rules** (apply to `scan_sessions.py`, `audit_secrets.py`, and `build_dataset.py` so they run unmodified on any OS):
  - Resolve workspace and user directories dynamically with `Path(__file__).resolve().parent.parent` / `Path.cwd()` and `Path.home()` — **never** hardcode `/home/<user>/...`, `/Users/<user>/...`, or `C:\Users\<user>\...`.
  - Always pass `encoding="utf-8"` on every `open()`, `read_text()`, and `write_text()` (prevents Windows `cp1252` `UnicodeEncodeError`/`UnicodeDecodeError` on transcripts containing emojis or non-ASCII text).
  - Always open SQLite databases read-only via `Path(db_path).resolve().as_uri() + "?mode=ro"` (not `f"file:{path}?mode=ro"`, which breaks on Windows backslashes and drive letters).
  - Check directory segments with `Path.parts` (e.g. `"subagents" in fp.parts`, never `"/subagents/" in str(fp)`).
  - Normalize manifest/catalog `relative_path` values with `.as_posix()`, and open CSV writers with `newline=""`.
  - Decode URL-encoded session folder names (e.g. Grok CLI) with `urllib.parse.unquote()` without assuming a leading `%2F` (Windows encodes drive paths like `C%3A%5C...`).
  - Avoid shell-specific operators (`find ... | grep`, backticks inside double quotes, single-quote JSON escaping) when calling tools — prefer Python scripts or `subprocess.run([...])` argument lists.

### C. Request Brief & Compliance Rules
Place the DataVendor opportunity brief in the working directory as `task.md` (strictly excluded from uploads). Confirm the opportunity's rules before scanning:
- **History window**: Typically last 6 months (enforce **both** `date_start >= cutoff` AND `date_end <= max_date`).
- **Turn completeness**: Raw session exports as the tool wrote them, **zero turns removed** (`turns_removed: 0`).
- **Required per-session fields**: Named `model`, one-line `what_went_wrong`, and verified `correct_result` (what was done instead).
- **Disqualifiers**: Synthetic/edited sessions, tutorials/demos/homework, sessions where nothing went wrong, unredacted secrets/credentials/private keys, client/employee/patient PII, employer confidential designs, or prohibited safety domains.
- **Packaging choice**: Either **one unified multi-agent dataset** (helps hit `100+` qualifying sessions from one seller) or **separate datasets per agent** (`datasets/<agent>/` + `samples/<agent>/`).

---

## 2. Local Agent Storage Locations & Parsing Rules

All `<HOME>` paths resolve via `Path.home()` (`~` on Linux/macOS, `%USERPROFILE%` on Windows). Where OS-native data/config directories differ, all three platforms are listed.

| Agent / IDE | Primary Session Path | Format | Model Extraction | Key Caveats |
|---|---|---|---|---|
| **Antigravity CLI** | `<HOME>/.gemini/antigravity-cli/brain/<uuid>/.system_generated/logs/` | `transcript_full.jsonl` (preferred) or `transcript.jsonl` | `PLANNER_RESPONSE.model`; for pre-Nov 2026 logs, parse `<USER_SETTINGS_CHANGE>` with regex `Model Selection\` from .*? to ([^\n<\\]+?)\. No need to comment` *(do NOT stop at the first `.`, or `Gemini 3.8 Flash (High)` truncates to `Gemini 3`!)* | Join `<HOME>/.gemini/antigravity-cli/conversation_summaries.db` (via `.resolve().as_uri() + "?mode=ro"`) for `title`, `workspace_uris`, `parent_conversation_id`, `nesting_depth`. Exclude subagents & the current active session UUID. Older July 2026 logs may contain pre-existing tool-writer truncated/wrapped JSONL lines — preserve verbatim (`turns_removed: 0`) and record `preexisting_parse_errors` in `MANIFEST.json`. |
| **Antigravity IDE** | `<HOME>/.gemini/antigravity/conversations/*.pb` (also check `antigravity-ide/` & `antigravity-backup/`) | Binary protobuf (`.pb`) | Not plaintext | Non-plaintext binary; check mtime window first. |
| **Grok CLI** | `<HOME>/.grok/sessions/<url-encoded-cwd>/<uuid>/chat_history.jsonl` | JSONL (`system`, `user`, `reasoning`, `assistant`, `tool_result`) | Regex `You are (Grok [0-9.a-zA-Z-]+)` in `system` message (fallback `usage.json` / `events.jsonl`) | Read companion `signals.json` (`turnCount`, `errorCount`, `toolFailureCount`, `cancellationCount`, `hasReverted`), `summary.json`, `prompt_context.json`, and `usage.json`. Ignore `user` rows with `synthetic_reason`. Skip 0-turn stub sessions. Decode `<url-encoded-cwd>` via `urllib.parse.unquote()` (handles both Unix `%2F...` and Windows `C%3A%5C...`). |
| **Claude Code** | `<HOME>/.claude/projects/<encoded-cwd>/<uuid>.jsonl` | JSONL (`user`, `assistant`, `system`, `custom-title`) | `message.model` on `assistant` rows (ignore `<synthetic>`) | Skip nested subagent files (`"subagents" in fp.parts`). `<synthetic>` rows usually indicate API quota/403/auth errors rather than real model runs — reject them. Detect tool errors via `tool_result.is_error == true`. |
| **Codex CLI** | `<HOME>/.codex/sessions/YYYY/MM/DD/rollout-*.jsonl` | JSONL (`session_meta`, `turn_context`, `response_item`, `event_msg`) | `turn_context.payload.model` (or `response_item.payload.model`) | Check both `date_start` and `date_end` inside the history window (long-lived threads resumed later may have started >6 months ago). |
| **OpenCode (CLI + Rune Desktop)** | **Linux**: `${XDG_DATA_HOME:-~/.local/share}/opencode/opencode.db` & `~/.local/share/rune-opencode.stable/opencode.sqlite`<br>**macOS**: `~/Library/Application Support/opencode/opencode.db` (or `~/.local/share/opencode/opencode.db`) & `~/Library/Application Support/rune-opencode.stable/opencode.sqlite`<br>**Windows**: `%LOCALAPPDATA%\opencode\opencode.db` (or `%APPDATA%\opencode\`) & `%LOCALAPPDATA%\rune-opencode.stable\opencode.sqlite` | SQLite → canonical JSON via `opencode session export <id>` | `assistant.model` (`providerID` + `id`) or `session_v2.model` | Prefer `opencode session list` / `opencode session export <id>` (OS-agnostic) whenever available. Assistant entries live under `type == "assistant"` with `content` list and `error` object (ignore `type == "idle"`). Cross-check Rune `session_preview` table for any IDs missing from `opencode.db`. |
| **Gemini CLI** | `<HOME>/.gemini/tmp/<project>/chats/session-*.json` | JSON | Session metadata / messages | **Important:** `<HOME>/.gemini/history/<project>/` holds shadow-git rollback checkpoints (`.git`), **NOT** chat transcripts. If `tmp/` is empty on an SSD with OS TRIM enabled (Linux `fstrim.timer`, macOS APFS TRIM, Windows NTFS Storage Optimizer / `ReTrim`), deleted transcripts cannot be recovered locally. |
| **Secondary IDEs** | `<IDE_USER>/globalStorage/rooveterinaryinc.roo-cline/tasks`, `<IDE_USER>/globalStorage/kilocode.kilo-code/tasks`, `<IDE_USER>/workspaceStorage` where `<IDE_USER>` is:<br>**Linux**: `${XDG_CONFIG_HOME:-~/.config}/<IDE>/User`<br>**macOS**: `~/Library/Application Support/<IDE>/User`<br>**Windows**: `%APPDATA%\<IDE>\User`<br>*(`<IDE>`: `Code`, `Antigravity`, `Cursor`, `Windsurf`)* | Extension task dirs / `state.vscdb` | Tool-dependent | Inspect key sizes before assuming empty; only parse if real chat/composer payloads exist. |

---

## 3. Recommended Directory Layout

Keep working files and uploadable datasets strictly separated:

```text
<work_dir>/
├── task.md                     # Opportunity brief — NEVER uploaded
├── DV.md                       # This workflow skill — NEVER uploaded
├── scripts/                    # Reusable tooling — NEVER uploaded
│   ├── scan_sessions.py        # Phase 1: read-only discovery & dossier builder
│   ├── audit_secrets.py        # Phase 3: literal in-place redactor & strict scanner
│   └── build_dataset.py        # Phase 4: packager, manifest/catalog writer & verifier
├── reports/                    # Internal audit & review artifacts — NEVER uploaded
│   ├── inventory.json
│   ├── inventory_report.md
│   ├── candidate_dossiers/
│   ├── opencode_raw/
│   ├── annotations.json
│   ├── secret_audit.json
│   ├── upload_plan.md
│   └── upload_receipt.json     # Final asset & sample IDs, URLs, dv version & status
├── datasets/<agent>/           # Upload-ready asset per agent (or datasets/unified/)
│   ├── README.md
│   ├── MANIFEST.json
│   ├── CATALOG.csv
│   └── sessions/
└── samples/<agent>/            # Proper-subset free sample (1 if <=4 total; up to 3 if >4)
    ├── README.md
    ├── MANIFEST.json
    └── sessions/
```

---

## 4. Six-Phase Execution Workflow

### Phase 1 — Read-Only Discovery & Candidate Dossier Extraction
Run `scripts/scan_sessions.py`:
- Read all agent stores strictly **read-only** (SQLite URI `Path(db_path).resolve().as_uri() + "?mode=ro"`). Never modify originals in `<HOME>`.
- Export DB-backed OpenCode sessions to `reports/opencode_raw/<id>.json` using `opencode session export <id>`.
- Compute mistake-triage signals per session (note: heuristics are for **triage only**, never final approval):
  - User correction/pushback keywords (`"wrong"`, `"you broke"`, `"still failing"`, `"not what I asked"`, `"loop"`, `"revert"`, `"hallucinat*"`, `"fix this"`, `"stop"`).
  - Tool/command failures (non-zero exit codes, stack traces, compiler errors, `is_error: true`, `signals.json` error counts).
  - Assistant self-corrections (`"my mistake"`, `"I misread"`, `"revert"`, `"good catch"`).
- Produce:
  - `reports/inventory.json` & `reports/inventory_report.md` (partitioned by window, model availability, subagent status, turn count `>50`, and signal score).
  - `reports/candidate_dossiers/<agent>.jsonl` (first 2 user prompts, correction excerpts with prior assistant turn, tool error samples, last 2 user/assistant turns).

### Phase 2 — Grounded Mistake Verification & High-Quality Labelling
Inspect every in-window candidate dossier (and open the raw transcript directly when a dossier excerpt is ambiguous). Parallel read-only subagents work well for large batches.

For **every** candidate, record either `approved` or `rejected` (with `reject_reason`) in `reports/annotations.json`.

**Rejection Reasons (common):**
- `started_before_6m_window` — began before cutoff date even if resumed later.
- `no_mistake_detected` — routine task or normal error-free execution.
- `meta_or_non_work` — date query, auth command, session-loader, "terminate session", or casual chat.
- `install_or_setup_only` — pure CLI/skill/MCP installation with no real-work coding mistake.
- `homework_or_tutorial` — coursework, exercises, demos, or tutorials.
- `synthetic_or_quota_error` — `<synthetic>` model or API billing/403/auth error log.
- `subagent_duplicate` — nested subagent run already captured by parent session.
- `missing_model_name` — no verifiable named model in the transcript.
- `too_short_or_trivial` — 0–2 turn stub with no substantive work.
- `confidential_or_prohibited` — contains employer NDA data, sensitive client/patient data, or prohibited domains.

**Required Labelling Fields for Every Approved Session:**
```json
{
  "session_uid": "grok-cli_2026-11-25_01a213ff",
  "session_title": "Broken MetaMask EVM Wallet Connection Loop in Frontend",
  "slug": "metamask-evm-wallet-loop",
  "agent": "grok-cli",
  "interface": "cli",
  "model": "Grok 4.7",
  "date_start": "2026-11-25",
  "date_end": "2026-11-25",
  "turn_count": 16,
  "user_turns": 4,
  "gt_50_turns": false,
  "domain": "Software Engineering / Web3 & Smart Contracts",
  "mistake_category": "tool_or_fix_loop",
  "what_went_wrong": "Agent repeatedly patched the wrong wallet adapter config instead of the active EVM provider, leaving MetaMask connection broken across retries.",
  "correct_result": "Updated the active MetaMask EVM connector configuration and verified wallet connection succeeds cleanly.",
  "source_path": "<HOME>/.grok/sessions/.../chat_history.jsonl",
  "status": "approved"
}
```

**Standardized `mistake_category` Taxonomy:**
- `tool_or_fix_loop`
- `build_or_test_breakage`
- `misread_requirements`
- `hallucinated_api_or_path`
- `wrong_config_or_deploy`
- `regression_or_broken_refactor`
- `wrong_analysis_or_output`

### Phase 3 — Literal In-Place Secret & PII Redaction (Staged Copies Only)
Run via `scripts/audit_secrets.py`:
- **Option A (Strict Exclusion):** Drop any session containing real secrets so files stay byte-for-byte untouched.
- **Option B (In-Place Literal Redaction — preserves 100% of turns):** Replace **only** literal sensitive tokens on the **staged copy** (never on originals in `<HOME>`) with typed ASCII placeholders so JSON/JSONL syntax remains 100% valid:
  - `[REDACTED_PEM_KEY]` (handle both raw newlines and JSON-escaped `\\n`!)
  - `[REDACTED_API_KEY]` (provider prefixes: `sk-`, `sk-ant-`, `sk-proj-`, `xai-`, `AIza`, `ghp_`, `gho_`, `ghs_`, `github_pat_`, `AKIA`, `ASIA`, `re_`, `phc_`, `phx_`, `sntryu_`, `rnd_`, `sb_secret_`, `xox*`, `glpat-`, `hf_`, `npm_`, `whsec_`, Telegram/Discord tokens)
  - `[REDACTED_JWT]` (`eyJ... . eyJ... . ...`)
  - `[REDACTED_BEARER_TOKEN]` (preserve `Bearer ` prefix)
  - `[REDACTED_DB_CRED]` (password portion of `postgres://`, `mysql://`, `mongodb+srv://`, `redis://`)
  - `[REDACTED_HEX_PRIVATE_KEY]` (64-hex string **only** when labeled by `PRIVATE_KEY`, `DEPLOYER_KEY`, `SIGNER_KEY`, `WALLET_KEY`, `SECRET_KEY`, etc. — avoid clobbering commit SHAs or tx hashes!)
  - `[REDACTED_ENV_SECRET]` (high-entropy `*_API_KEY=`, `*_SECRET=`, `*_TOKEN=`, `*_PASSWORD=`, `MNEMONIC=`)
  - `[REDACTED_EMAIL]` (personal emails; exclude placeholder/docs domains like `example.com`, `noreply.github.com`)
- **Structural recursive JSON/JSONL redaction (required)**: Decode each `.json` file or `.jsonl` line and apply regex redaction **only to string values**, then re-serialize (`ensure_ascii=False`). Do **NOT** run raw-text regex directly across valid JSON — patterns like `EMAIL_PATTERN` can match immediately after `\n` (e.g. `\nuser@...`), turning valid JSON `\n` into invalid `\[`!
  - For pre-existing malformed JSONL lines (e.g. old tool-writer truncation), fall back to raw-text redaction without removing the line, and assert `post_redaction_parse_errors <= preexisting_parse_errors`.
- Re-scan decoded strings in `--strict` verification, verify exact line counts, and record `redacted`, `redaction_count`, `redaction_types`, and `preexisting_parse_errors` per session in `MANIFEST.json` and `README.md`.

### Phase 4 — Stage Datasets, Samples & Run Verification Suite
Run `scripts/build_dataset.py` to generate:
- Descriptive staged filenames: `sessions/<date_start>_<mistake_category>_<slug>_<short_id>.<ext>`
- `MANIFEST.json` (complete structured index, checksums, redaction logs, `turns_removed: 0`)
- `CATALOG.csv` (flat spreadsheet view)
- `README.md` (buyer-ready dataset card, dynamic date range, named model breakdown, mistake taxonomy, domain counts, session index, privacy/integrity statement)
- Deduplicate comma-separated model names when building `MANIFEST.json` `models`, `README.md`, and dataset descriptions.
- Avoid shell backticks inside double-quoted CLI `--description` / `--set` arguments.
- Companion `samples/<agent>/` must be a **proper subset** (`1` session when `<= 4` total, up to `3` when `> 4`), preferring clean files with `preexisting_parse_errors == 0`, `>50 turns`, and distinct mistake categories.
- When computing evidence-backed `agent_traces` booleans, check `"tool_calls"` / `"GENERIC"` (Antigravity CLI) in addition to `"tool_use"`, `"tool_call"`, `"function_call"`, and `"tool_result"`.
- `reports/upload_plan.md` with exact prepared `dv upload` and `dv upload --sample` commands.

**Mandatory Verification Gate (ALL 3 must exit `0`; runs identically on Linux, macOS & Windows):**
```bash
# 1. Confirm no brief, skill, or env files leaked into upload directories
<PY> -c "import pathlib, sys; bad=[str(p) for d in ('datasets','samples') if pathlib.Path(d).exists() for p in pathlib.Path(d).rglob('*') if p.is_file() and (p.name.lower() in {'task.md','dv.md'} or p.name.lower().startswith('.env'))]; print('PASS: excluded task.md, DV.md, and .env files' if not bad else ('FAIL: ' + str(bad))); sys.exit(bool(bad))"

# 2. Strict secret/PII rescan across every staged file
<PY> scripts/audit_secrets.py --strict datasets samples

# 3. Structural parity, SHA-256 hashes, JSON/JSONL syntax, strict 6m bounds,
#    non-empty required metadata, and turns_removed == 0
<PY> scripts/build_dataset.py --verify-only
```

### Phase 5 — User Review Gate & DataVendor Upload
**STOP after Phase 4 and present the staged catalog for explicit user approval.**

Only after the user confirms:
1. Upload each dataset directory as `--type agent_traces` with complete, evidence-backed metadata:
   ```bash
   dv upload datasets/<agent> \
     --type agent_traces \
     --title "<Descriptive Buyer-Ready Title>" \
     --description "<Count, date range, models, domains, zero turns removed, annotations & redaction note>" \
     --set agent_harness="<Agent Name>" \
     --set 'models_used=["<model-1>","<model-2>"]' \
     --set 'languages=["English"]' \
     --set 'domains=["Software & AI"]' \
     --set session_count=<N> \
     --set turn_count=<TOTAL_TURNS> \
     --set tool_calls_included=true \
     --set environment_state_included=true \
     --set planning_steps_included=true \
     --set web_search_included=<true|false> \
     --set user_feedback_included=true \
     --set pii_redacted=true \
     --set exclusivity=unconfirmed \
     --set previously_licensed=false \
     --set anonymized=true \
     --set consent_verified=true \
     --expect-env prod \
     --expect-team <TEAM_UUID>
   ```
2. Upload the companion free sample as a separate evaluation asset using `--sample`:
   ```bash
   dv upload samples/<agent> \
     --type agent_traces \
     --sample \
     --title "Sample: <Descriptive Buyer-Ready Title>" \
     --description "Free evaluation sample (<K> representative redacted transcript(s); zero turns removed)." \
     --set ... \
     --expect-env prod \
     --expect-team <TEAM_UUID>
   ```
   *(In `dv 0.12.0+`, `dv upload --sample` replaced the legacy `dv sample upload` subcommand. Uploading alone keeps assets private for DataVendor evaluation — buyers see nothing until you explicitly create and publish a listing. Because shell quoting of JSON values like `["a","b"]` differs across Bash/Zsh, PowerShell, and CMD, prefer invoking `dv` via Python `subprocess.run([...])` with an argument list for 100% cross-platform reliability.)*
3. Upload smallest datasets first (surfaces any schema/CLI issue fast) and serialize transfers so only one temporary zip sits under `<HOME>/.dv/` at a time. Fill `history_start` / `history_end` on every asset if supported and not auto-populated.
4. Persist `reports/upload_receipt.json` incrementally after each agent with `dv_version`, `asset_type`, `asset_id`, `asset_url`, `sample_asset_id`, `sample_url`, and verified status.
5. Verify each uploaded asset and sample:
   ```bash
   dv asset status <ASSET_ID>
   dv asset show <ASSET_ID>
   dv --output json asset inspect <ASSET_ID> --values
   dv --output json asset custom show <ASSET_ID>
   ```

### Phase 6 — Draft Listing Review & Editing (Separate Confirmation Required)
Never create, edit, submit, or publish a listing silently as part of an upload. For each separate listing request:

1. **Read-only inspection**:
   ```bash
   dv --output json listing show <LISTING_ID>
   dv --output json asset inspect <ASSET_ID> --values
   dv --output json asset custom show <ASSET_ID>
   ```
   Check:
   - `status` (`draft` vs published), `published_at`, `has_buyer_activity`, `submissions`, `terms_ownership_accepted`.
   - **Assets vs Samples placement**: Platform **Totals** roll up both full datasets and companion samples together (e.g. `34` unique full sessions + `7` sample preview sessions display as `41`). Confirm samples sit in the **Samples** slot and state the unique non-overlapping count explicitly in the description.
   - Missing metadata (`history_start`, `history_end`, `exclusivity`, `thumbnails`, `custom_fields`).
2. **CLI vs Web UI capabilities (`dv 0.12.0`)**:
   - **CLI (`dv asset set` / `dv asset custom`)**: Updates asset-level metadata and custom fields only.
   - **Web UI (`/listings/<id>/edit`, via user or authorized browser tool)**: Required to edit listing **Title**, **Description**, pricing, membership, ownership terms, request submission, or publication.
3. **Web UI editing gotchas (verified)**:
   - **`Dataset title` has a hard 60-character limit** (editor shows `"Keep the title to 60 characters."` if exceeded). Keep titles concise, keyword-rich, and `<= 60` chars (e.g. `"Real-World AI Agent Mistake Sessions (5 CLIs, 34 Runs)"` = 54 chars).
   - **`Description` has explicit `Save` / `Cancel` buttons** (unlike the autosaving title input) — always click **`Save`**, wait for the buttons to disappear, and confirm no validation alerts remain.
   - Note that the listing editor has no separate `one_liner` field.
   - **Always keep status as `Draft`** unless the user explicitly confirms publication/submission as a separate step.
4. **Server-side verification & cleanup**:
   - Re-read `dv --output json listing show <LISTING_ID>` to confirm the exact saved `title`, `executive_summary`, `status`, and `updated_at`.
   - Close any browser tab opened for editing.

---

## 5. Hard Guardrails Checklist

- [ ] Original agent session files in `<HOME>` were **never** modified or deleted.
- [ ] All scripts are cross-platform (`Path.home()`, dynamic workspace paths, `encoding="utf-8"`, SQLite `.resolve().as_uri() + "?mode=ro"`, `Path.parts`, `.as_posix()`, no hardcoded `/home/` paths or POSIX-only shell pipes).
- [ ] Zero turns were removed (`turns_removed: 0`) from every staged session.
- [ ] Pre-existing tool-writer parse quirks (if any) were preserved verbatim with `post_redaction_parse_errors <= preexisting_parse_errors`.
- [ ] Structural recursive JSON/JSONL string redaction was used (no `\n` escape collisions).
- [ ] Both `date_start` and `date_end` fall strictly within the requested window.
- [ ] Every approved session has a **real named model** (full version string, never truncated or `<synthetic>`), descriptive **title**, **one-line `what_went_wrong`**, and **verified `correct_result`**.
- [ ] Companion free samples are a **proper subset** of their full datasets.
- [ ] `task.md`, `DV.md`, `.env*`, `scripts/`, and `reports/` are **absent** from every `datasets/` and `samples/` folder.
- [ ] `audit_secrets.py --strict` returns `PASS` with `0` unredacted findings.
- [ ] `build_dataset.py --verify-only` returns `PASS` with `0` errors.
- [ ] `dv doctor` passed and **Settings > Agreements** were confirmed before transferring files (never accepted on the user's behalf).
- [ ] Explicit user confirmation was received before uploading, updating asset metadata/custom fields, or editing/submitting/publishing a listing.
- [ ] All uploaded asset/sample IDs and URLs are saved in `reports/upload_receipt.json`, and any listing title is `<= 60` characters and verified server-side via `dv listing show`.
