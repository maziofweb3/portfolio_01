I found an opportunity from DataVendor that fits people who use AI coding agents every day. They are buying real sessions where an agent made a mistake during actual work.

> **Vendor invite link:** [Sign up on DataVendor](https://datavendor.ai/get-started?role=vendor&invite=UST577QJ)

Not the neat demos. The ugly ones. The agent looped on the same broken fix. It misread the task. It broke the build and blamed the wrong file. It made up a function or a reference that never existed. It reached the wrong result and only noticed later.

If that sounds like a normal Tuesday with your CLI agent, you probably have data worth money sitting on your laptop.

I have not sold anything to them yet and I am not going to pretend I have. I just went through what they are asking for, and I turned the whole workflow into a skill file I can hand to my own agent. This post explains the opportunity, what actually qualifies, the privacy rules, and how the skill works. If you want to submit a dataset yourself, the invite link is at the bottom.

## What DataVendor is actually buying

DataVendor wants raw AI session logs from real work where an agent made a mistake. They list examples like:

- Coding sessions where the agent looped, broke a build, edited the wrong file, or got stuck on a bad fix
- Professional work where the agent misread the task or produced a wrong output
- Science and medicine work where the agent got an analysis, calculation, or reference wrong

They also list tools and environments like Claude Code, Codex, Cursor, Cline, ChatGPT, Claude, Gemini, Microsoft 365 Copilot, Jupyter, and Lean. So it is not only coding. But coding sessions are the easiest place to start because most of us already have those logs.

The rules matter more than the list. A qualifying session needs:

- **Real work**, not a tutorial, demo, homework, or synthetic example
- **The mistake left in**. Do not clean it up or rewrite the transcript
- **Raw exports or notebooks** exactly as the tool wrote them, with no turns removed
- **The model named** clearly in the session
- **A one-line note** explaining what went wrong
- **The correct result**, meaning what was actually done to fix it or what the right answer was

The session should be from the last 6 months. Individuals, teams, and labs can all sell. Location does not matter.

They also mention some nice-to-haves: sessions with more than 50 turns, repository or file state before and after the fix, repeated mistakes, and research-level work. None of those are required, but they make a session stronger.

## What does not qualify

This is where people lose time, so read it twice.

DataVendor rejects synthetic, edited, regenerated, or demo sessions. No tutorials. No homework. No sessions where nothing went wrong. No fake mistakes you created just to sell something.

They also reject secrets, credentials, private keys, client data, patient data, confidential employer work, and anything from prohibited or unsafe domains. And they ask for medical data to be properly de-identified under HIPAA.

That last part is serious. Do not upload a raw log that contains your `.env` file, an API key, a database password, a client's name, a patient's details, or code your employer considers confidential. Check your contracts and NDAs first. If you are not allowed to share a session, do not share it.

## About the payout

The listing shows a total payout of up to $555,000. Read that carefully. That is the total payout pool across the opportunity, not a promise that one person gets $555,000. I do not know how much an individual dataset will pay because I have not submitted one. Treat any number as a pool, not a salary.

If you go in expecting a lottery ticket, you will be disappointed. If you already have months of messy real sessions, this is a way to package something that is already on your machine.

## The skill I put together

I did not want to manually hunt through session folders, label mistakes in a spreadsheet, and hope I redacted everything properly. So I wrote a reusable skill file that walks an agent through the workflow.

The skill lives in a file called `DV.md` and it is written for CLI and IDE agents. You can grab a copy here:

[Download the DataVendor agent mistakes skill](https://maziofweb3.online/skills/datavendor-agent-mistakes.md)

Here is what it does in plain English:

1. **Finds session logs** from agents like OpenCode, Claude Code, Codex, Gemini CLI, Grok CLI, Cursor and other IDE tooling.
2. **Checks for real mistakes** and labels each session with a mistake category, a one-line summary, and the correct result.
3. **Redacts secrets and personal data** on staged copies only. The original logs in your home directory stay untouched.
4. **Builds the package** with clean dataset folders, a manifest, a catalog, and a free sample.
5. **Verifies everything** before upload with checks for excluded files, secrets, checksums, turn counts, and date windows.
6. **Stops for your approval** before uploading anything or touching a listing.

It is not a magic button. You still have to review the candidates it finds and confirm the notes are true. The skill is careful about that on purpose, because a wrong label or a leaked key is worse than a missed sale.

## How I would use it

Here is the flow I would follow.

First, sign up as a vendor through this invite link:

[DataVendor vendor signup](https://datavendor.ai/get-started?role=vendor&invite=UST577QJ)

Then install or update the `dv` CLI and check your setup:

```bash
dv --version
dv upgrade
dv login
dv auth whoami
dv doctor
dv upload types
```

`dv doctor` checks your version, environment, auth, and agreements. Do not accept agreements on autopilot. Read them. You will likely need the Mutual NDA and Vendor Platform Access Agreement before uploading, plus the Data Processing Addendum if the logs contain personal data, and the Vendor Data Sharing Agreement before publishing a listing.

Next, copy the skill file and give it to your agent. Tell it where your session logs live and ask it to run the discovery and audit phases first. It should produce an inventory, candidate dossiers, and a list of rejected sessions with reasons.

After that, review the approved sessions yourself. Check the one-line mistakes, the correct results, and the dates. Then run the redaction and build steps and read the verification output. Only upload after you have looked at the staged files and the `MANIFEST.json` yourself.

Do not upload the skill file, a `task.md` brief, helper scripts, reports, or any `.env` file along with the dataset. Those are for your own workspace.

## One last warning

Session logs are messy by nature. They can contain more than you remember: file paths with your name, client repositories, old API keys, database URLs, messages pasted from other people, and private notes. The skill redacts a lot, but you are still responsible for what you upload.

Keep the originals untouched. Work on staged copies. Read the output before you send it. And if a session crosses a confidentiality line, leave it out.

If you have been running agents for real work over the last few months, open your session folder and see what is in there. The worst sessions might be the most useful ones now.

The invite link again: [https://datavendor.ai/get-started?role=vendor&invite=UST577QJ](https://datavendor.ai/get-started?role=vendor&invite=UST577QJ)
