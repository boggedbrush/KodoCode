# Messages and context

Use the composer to send prompts, attach files, reference threads or pull requests, invoke skills, and steer or queue follow-ups.

## Limits and large pastes

- **Message length**: Up to 120,000 characters.
- **Large pastes**: Pasting 32 KiB+ of text (or any paste that would exceed the message limit) turns it into a text-file attachment so it doesn't bloat the prompt. Use `Cmd+Shift+V` (Apple) or `Ctrl+Shift+V` (Windows/Linux) to paste inline instead.

## Formatting

The composer renders Markdown live as you type and reveals raw markers when your cursor enters styled text. The agent receives the exact Markdown you typed.

- Disable live styling, list continuation and nesting, and wrapping of selected text in **Settings → Chat → Rich text composer**.
- Standard Markdown triggers (`- `, `1. `, `- [ ] `, `> `, `# `, `---`, and ` ``` ` + Enter) create lists, quotes, headings, rules, and code blocks.
- In lists/quotes, `Shift+Enter` continues (or exits on an empty line), and `Tab` / `Shift+Tab` indents or outdents (outside a list, `Shift+Tab` switches the [mode](#modes)).
- In code blocks, `Enter` keeps indentation, `Tab` / `Shift+Tab` indents selected lines, and closing ` ``` ` + Enter (or two blank lines) exits the block.

## Attach files

Attach up to **100 files** per message:

- **Images**: Up to 10 MiB each, 80 MiB total per message. HEIC/HEIF photos are converted to JPEG, and oversized photos are resized automatically.
- **Other files (including videos)**: Up to 50 MiB each (subject to environment limits). Video attachments pass a file path; only [Antigravity](./providers-antigravity.md#skills-and-attachments) sends supported videos natively to Gemini models.

Files upload to the environment's machine as soon as you attach them, and all uploads must finish before sending. Provider and model limits still apply.

- **Web and desktop**: Drag, paste, or pick files. Reloading before an upload finishes requires re-attaching.
- **Mobile**: Pick files, share into T3 Code via the system share sheet, or drag images in Android split screen.

In the desktop app, when the thread's environment runs on this computer, drag a
folder onto the composer or choose **Folder…** from the attach button to add its
path. Nothing is uploaded, so there is no size limit; the agent reads the folder
in place.

See [images and videos](#images-and-videos-in-messages) for previewing and saving media.

## Modes

Every thread has a mode, shown as a chip in the composer footer. **Code** is the
default and the only mode that can change your workspace; new threads always
start in it.

- **Ask** answers questions about the code. Read-only.
- **Design** works out what to build, how it should behave, verified constraints vs. assumptions,
  key decisions, acceptance criteria, and any implementation plan; nothing changes until you
  approve it. Read-only.
- **Code** implements changes.
- **Review** reviews your working changes against any approved design, decisions, and acceptance
  criteria. Read-only. The **Review** button on a turn's changed-files card switches the thread to
  Review and puts a request to review that turn in the composer; you press send. It is not offered
  on workers, on Shō (将), or while a turn runs.

Switch with the chip, with **Shift+Tab** in the composer (it cycles Ask, Design,
Code, Review; in a nested list item it outdents instead), or by sending `/ask`,
`/design` (or `/plan`), `/code` or `/review` on its own. The mode belongs to the thread: it is
saved on the server as soon as you switch, and every client that has the thread
open follows it. Messages sent from the phone, from a connected app or by a
background agent run in the thread's current mode. Read-only modes ask the
provider to refuse writes; how strictly it can differ by provider.

A turn that is running keeps the mode it started in. If you switch meanwhile, the
chip says the new mode applies from the next turn, and new messages queue instead
of steering the running turn. A queued message runs in whatever mode the thread is
in when it starts, so switching to Code while messages are queued asks you to
remove them first.

When a Design turn finishes, a banner offers **Implement in Code**.
Accepting switches the thread to Code and starts a turn that implements the approved design with its
decisions and acceptance criteria intact. **Keep designing** dismisses the banner; replying also
keeps the thread in Design. Providers that do not produce a separate plan artifact offer the same
choice for the agent's final reply. If the turn cannot start, the thread returns to Design and the
banner stays. Accepting is unavailable while messages are queued.

### Models by mode

By default every mode runs on the thread's model. To give a mode its own, open
**Settings → Threads → Models by mode** and pick a model (and reasoning effort)
for Ask, Design, Code or Review. **Use the thread's model** clears a mode. Judge appears
below them as a role: a [loop](#loops)'s judging stage uses it, and it follows the Review
model until you set it. **Lead / Shō (将)** is the model of a thread that has
[Sub-agents](#sub-agents) on and of [Shō (将)](./orchestrator.md); it follows the thread's own model until you set it.

- The composer shows the model the current mode will use, labelled "Ask default"
  (or the mode's name), and updates as you switch modes. Hover the label for the
  details. Changing the reasoning effort there is a pick of that model with the new
  effort, held for the next message like any other pick; the effort a mode default
  starts with is set in Settings.
- **A model a person or an agent chooses for a message always wins for that message.**
  A mode's default fills in only when nobody chose. A pick made in a mode that has a
  default applies to that one message: afterwards the thread's own model and the mode's
  default are both as they were, and the next message in the mode uses its default again.
  In a mode without a default, a pick changes the thread's model, as everywhere else.
  What counts as a choice: a model picked in the composer or on mobile, the model a
  scheduled task is set to, and the provider or model an agent names when it starts
  or delegates to a thread. A thread, task or message that only inherits a model is not a choice.
- Switching to a mode without a default returns to the thread's own model, not the
  previous mode's.
- Each message records the model it ran on. If a mode's model is unavailable (its
  provider is off for the thread's project, not installed or signed in, or no longer
  offers the model), the message runs on the thread's model and the composer says so
  before you send. Some reasons only the server can see, such as a provider that refuses the
  switch or background work still running in the current one; a message that ran
  on the thread's model for one of them says so above it in the thread: which model
  ran, which was wanted and why not. A queued message is checked again when it starts.
- Moving between providers inside one thread passes a text summary of the
  conversation, not the provider's own session, and the composer says so before you
  send. Threads whose provider cannot hand over a conversation keep their provider,
  so a mode default from another provider is skipped there. Moving between models of one
  provider keeps its session where the provider allows it.
- Messages from mobile, connected apps and background agents follow the same rule,
  because the server applies it. Compaction, wake-ups and notices, and restarts and
  continuations of an earlier turn keep the model the conversation is on and never
  switch to a mode's default.

## Send while the agent is working

Choose your default follow-up behavior in **Settings → Chat → Follow-up behavior** (per client):

- **Queue**: Holds the message on the server for the next turn.
- **Steer**: Injects the message into the running turn (when supported by the agent).

Shortcuts while a turn is running:

- **Opposite action**: `Cmd+Enter` (macOS) or `Ctrl+Enter` (Windows/Linux) uses the non-default action. If your send shortcut already requires `Cmd/Ctrl+Enter`, add `Shift`. On mobile, long-press the send button or use `Cmd/Ctrl+Return` on a hardware keyboard.
- **Steer oldest queued message**: `Cmd+Shift+Enter` (macOS) or `Ctrl+Shift+Enter` (Windows/Linux) sends the first queued message as a steer without touching your current draft. Remap `thread.steerQueuedMessage` in **Settings → Keybindings**, or add a rule in your [keybindings file](./keybindings.md#edit-the-configuration-file) to trigger it on `mod+enter` when the composer is empty:

```json
{
  "key": "mod+enter",
  "command": "thread.steerQueuedMessage",
  "when": "composerFocus && turnRunning && composerEmpty"
}
```

- **Edit most recently queued message**: `Option+Up` (macOS) or `Alt+Up` (Windows/Linux) at the start of the composer (`thread.editQueuedMessage`).

Slash commands (such as `/compact` or `/context`) wait for the current turn to finish rather than steering into it. [Goal](#goals) commands are the exception.

## Queue messages offline on mobile

Mobile keeps local copies of draft attachments so you can preview them and queue messages offline. Uploads resume on reconnect, and drafts/queued messages survive app restarts and T3 Connect sign-out (restored when signing back into the same account).

## Loops

A loop works on one request in rounds. Each round plans, codes, reviews and judges,
and the Judge decides whether the request is complete or what is still outstanding.
Start one by sending `/loop <request>` on its own, or `/loop 5 <request>` to allow at
most five rounds (the default is three; the cap is sixteen; a request is at most 20,000
characters and takes no attachments). A loop starts only when no turn is running on the
thread, and the thread runs one loop at a time. Your `/loop` message stays in the thread
as you sent it; each stage's own hand-off message shows as a one-line marker such as
"Round 2 · Review", which opens to the text that stage was told. The card above the
composer shows the round and stage, for example "Round 2 of 3 · Review".

An agent or a scheduled task can send `/loop` to a thread too. A sender that is limited
to a mode below Code cannot start, extend, approve or retry a loop, because the coding
stage writes to the workspace; it is refused with that said, and nothing is started.
A loop does not start loops: a request from a thread that is running a loop (or from a thread
under it, such as a delegated task) is refused. An agent also cannot start a new loop on a
thread whose last loop the budget or you stopped, or ended with a message; only you can start
over there. Starting a loop as the first message of a new thread works, except when the thread
gets a new worktree: the worktree is made while the first stage would already run, so
create the thread first and send `/loop` in it.

- Design, Review and the Judge are read-only; only Code changes your workspace, under
  the thread's usual permission mode. Each stage runs in its own mode and on that
  mode's model, and the thread's own model is unchanged afterwards. Every stage starts
  a fresh conversation and is told everything it needs: the request, the plan, the
  changes and the findings.
- While a loop runs, only the loop sets the thread's mode. The mode picker is locked,
  and the server refuses a mode change from anywhere else (mobile, an agent, another
  client), saying to stop the loop first.
- **Stop** on the card or `/loop stop` ends the loop and interrupts the stage that is
  running. `/loop status` says where it is. Neither leaves a message in the thread.
- When a loop ends, the thread goes back to the mode it started in once nothing is
  running, unless you changed the mode after it ended. This also happens for a loop
  that ended while the server was down: it is finished the next time the server starts,
  and a stage run that a restart or a usage-limit auto-resume would have continued does
  not run on after the loop has ended.
- **Any message you send on the thread ends the loop**, including one you steer into
  the stage that is running; so does a message from a scheduled task or another agent.
  The message is yours to run: a message that starts its own turn runs in the mode the
  thread started in, and no later stage starts. The stage that was running is not
  interrupted; it finishes first, so a message queued behind it waits for it. A steer
  joins that stage's turn, and the mode goes back when that turn finishes. Wakes from
  delegated tasks, monitor notices, context compaction and restart continuations are
  not your messages: they do not end the loop, and the loop waits for them to finish
  before it starts the next stage.
- A loop also ends when the Judge finds the request complete; when the round limit is
  reached with work outstanding (**Run N more rounds** continues it); when the Judge's
  answer cannot be read (**Retry judge** asks again; nothing is retried
  automatically); when a stage fails, finishes without a reply, or the provider's usage
  limit is hit; or when the loop cannot make progress, for example it cannot get the
  thread into a stage's mode. The card says why. A loop that ends without being
  complete lists what the Judge last said was outstanding.
- A stage that needs an approval waits for you, and the loop continues once it is
  answered.
- **After a loop, the thread continues from the last stage's conversation**, not from
  everything the loop did. The loop's own messages stay visible in the thread.
- A Review or Judge reply ends with a result block, which must be the only one of its
  kind and the last thing in the reply; otherwise the reply is not read as a result (the
  loop stops on an unreadable Judge answer, and carries on with the raw text of an
  unreadable review). In Review-mode replies and the loop's Judge replies a valid block
  shows as a compact list inside the reply (mobile shows the same as plain text). An
  example block in an Ask, Design or Code reply is left as written.
- The findings card with **Fix in Code** is for a Review-mode turn that is the newest run
  on the thread when no loop is running. A loop ends with its Judge, so after a loop
  there is no findings card; the list is in the loop's review reply.

### Design approval, budget and the summary

Settings → Threads → **Loop** sets the defaults (rounds, design approval, budget). `/loop 5 …`
overrides only the rounds.

- **Design approval.** _Ask me first_ holds the loop after the Design stage. The card says the design
  is ready; **Approve design** starts coding and **Stop** ends the loop. A message you send
  also ends it. The hold survives a reload and a server restart. On mobile, a banner above the
  composer shows "Loop · Round 2 of 3 · Review", **Stop** and **Approve design**, and
  how it ended.
- **Budget.** A loop stops before its next stage when the provider that stage will use is at
  or above the usage-limit percentage (default 90), when its priced cost reaches the cost cap,
  or when its tokens reach the token cap. The budget is a soft cap: it is checked between
  stages, so a stage that is already running always finishes and a loop can pass a cap by up to
  one stage. The caps and the percentage are fixed when the loop starts; changing them in
  Settings applies to loops started afterwards.
- **Usage limits.** Any of the provider's usage windows can stop a loop, the fullest one counts,
  and the stop says which ("Claude weekly Opus window at 95%"). The provider is the one the
  stage will really run on, including when its configured model cannot run and it falls back
  to the thread's own. Before each stage the loop asks that provider for a fresh reading and
  waits a few seconds at most. If it cannot get a reading from the last two minutes, or the
  provider reports no limit windows, that stage cannot be checked: the loop goes on, and the
  summary says how many stages ran unchecked. That note stays for the rest of the loop. If the
  check itself fails, the loop stops rather than spend unchecked.
- **Cost and token caps.** The cost cap counts only stages whose model has a price at API rates
  (the Usage page's prices, including your overrides); a stage without one is not counted as
  free, and the summary lists it. The token cap counts uncached input, cache writes, output
  and reasoning, plus the subagent and compaction tokens a provider reports; cache reads are not
  counted (the summary shows them separately). A stage whose provider reports no usage is not
  counted. Subagent and compaction tokens have no price, so a stage that used them has a cost
  that is a floor.
- **Summary.** When a loop ends, the card shows why it stopped, one line of totals and, when
  there is one, the savings headline. **Details** opens the rounds (the latest open, earlier
  ones folded), what is outstanding, the budget notes, the savings detail and the limit
  readings, in a scrolling area. Dismissing the card is remembered in that browser for that
  loop, so a reload keeps it hidden and the next loop shows. A total reads "At least" whenever
  something is missing from it: a stage that reported no usage or only part of it, a stage
  without a price, or the stage that was running when you stopped the loop, which is added
  once its run has finished. A provider that reports no token usage shows as "not reported",
  never as zero.
- **Estimated savings.** Compares what the Code stage (and Plan, when it ran on a different
  model) cost with what the same tokens would cost at the rates of the Judge model, or the
  Review model when no Judge is set. It is an estimate: a stronger model would use different
  token counts, and prices are API list prices, not what a subscription costs you. Stages with
  no price are left out and listed. When the cheaper model cost more, it reads "Cost $X more
  than <model> would have". It also shows token share by model, and the change seen in each
  usage-limit window around each stage, only when two different readings were taken (before and
  after); other work on the same account moves those windows too, so they are not the loop's
  cost. No "quota saved" figure is shown. If no Judge or Review model is set there is nothing
  to compare against and only token share is shown; if Code ran on the reference model itself
  it says "Nothing to compare".
- **Savings on the Usage page.** The **Loop and sub-agent savings** section of the Usage page
  adds up the estimates of every loop that has ended on that environment, and of the workers
  a Sub-agents lead has finished (see [Sub-agents](#sub-agents)), for the last 30 days and all
  time. It keeps counting after you delete a thread or project, and there is no way to clear
  it. It reads "at least" when a loop's figure leaves a stage out, counts loops that could not
  be priced apart (never as zero), and reads "Cost about $X more" when the total went the
  other way. Loops are recorded when they end, so loops that ended before this version
  are not included.

Agents can use `t3_loop_start`, `t3_loop_stop` and `t3_loop_status`. Start and stop are
refused when the calling thread is in Ask, Design or Review mode, and for a thread that leads
sub-agents; reading status is allowed. A thread cannot loop while its own turn is running, so
`t3_loop_start` needs another idle thread named in `threadId`, and is meant for when you ask for a
loop.

## Sub-agents

Turn on **Sub-agents** (the chip beside the mode picker) and a thread leads instead of doing the
work itself. The lead plans, hands each piece to a worker with `delegate_task`, waits for the
result and checks it before it tells you it is done. Workers are ordinary threads: they show
inline in the lead's conversation, and you can open one to see what it did or to pick its model.

- **Models.** The lead runs on the **Lead / Shō (将)** model in **Settings → Threads →
  Models by mode**, or on the thread's own model when that is unset. A worker runs on the model
  of its own mode: a Code worker on the Code model, a Review worker on the Review model. The lead
  cannot choose a worker's model, whatever it asks for. A model you pick for a message still wins
  for that message. A worker whose mode has no model set runs on the lead thread's own model.
- **The lead only reads.** A lead never writes, even in Code mode: its own turns run under the
  same read-only enforcement as Review (edits denied, shell on approval; the T3 tools that change
  things are refused). The thread still shows Code, and that is the mode its workers get. Turning
  Sub-agents off lets the thread write again, from its next turn; a session that cannot switch
  in place restarts for it, as it does when you change mode.
- **What workers may do.** A Code thread's lead can start Code workers (they write) and Review
  workers (they only read). A thread in Ask, Design or Review never gets a worker that can write:
  its workers are read-only too. A worker never has a broader runtime mode than its thread.
  Workers cannot start workers, threads or loops, fork themselves or message other threads. A
  lead hands work over only with `delegate_task`, in its own environment: it cannot create or
  launch other threads, and what it starts or messages through the other tools (a scheduled task, a
  message, a queued run) is held to the read-only floor, never to the Code mode it displays. Where the provider allows it (Claude and OpenCode), the provider's own
  subagent tool is turned off for a lead, because it would let the lead pick a model; on other
  providers the lead is only instructed not to use it.
- **Limits.** At most three workers run at once for a lead (change it in Settings, up to six),
  and a turn starts at most eight. Before it starts a worker T3 Code checks the usage limit of
  the worker's provider against the same "Stop at usage limit" setting a loop uses, and refuses
  with a message the lead passes on to you. It refuses the same way when the limit cannot be read.
  The lead is also told its usage with each message and can read it with `t3_usage_status`; see
  [Orchestrator](./orchestrator.md#usage).
- **Turning it on.** The chip is disabled, with the reason on hover, while a turn or a loop runs,
  while workers are running, and when the thread's provider cannot receive the delegation tools.
  It is also in the command palette (**Toggle sub-agents**, which you can bind to a key under
  `composer.subAgents`) and, on mobile, in the thread's settings sheet. **Settings → Threads →
  Delegate to sub-agents** sets the default for new threads, and a project can override it.
  Each thread keeps its own switch, so changing the default does not change threads that
  already exist. A thread that has Sub-agents on cannot run `/loop`; turn it off first.
- **Workers and cost.** Open a worker and a line at the top says whose it is (a link back to the
  lead), its mode and its model. In the lead, a line under the header shows what the lead and its
  workers used, and an estimate of what delegating saved against running the workers' tokens on the
  lead's model. Like the loop's, it is an estimate at API list prices; a model with no price is
  shown as unpriced, never as free, and a figure that leaves something out says "at least". The
  **Usage** page's **Loop and sub-agent savings** section adds finished workers to the loops, and
  says how much each contributed. Work from before this was added is not back-filled.
- **Stop.** Stop on the lead stops every worker. **Stop workers**, in the banner above the
  composer while workers run, ends them and leaves the lead's turn going.

A worker that runs without activity past **Settings → Threads → Quiet worker time** is marked
quiet on its own line and in the lead's; it is only a flag.

A loop is cheaper for multi-round work (implement, review, fix until clean), because it runs
those rounds without lead turns. You can run `/loop` on a thread that is not leading; a lead does
not start loops itself, and hands each fix to a new worker. Agents can read and change the switch of
another idle thread with `t3_sub_agents_status` and `t3_sub_agents_set`; they cannot change their
own thread's, and a caller in Ask, Design or Review, or a lead, cannot change any.

## Custom models and defaults

- **Remembered defaults**: T3 Code remembers your last provider, model, and options for new threads. A project's configured model overrides this. Leaving reasoning level or service tier unset uses the provider's default.
- **Custom models**: Add unlisted models in **Settings → Providers → Models** (web and desktop; not supported for Antigravity, which uses its account catalog).
- **Rename a built-in model across all clients**: Add an entry in the server's `userdata/settings.json`:

```json
{
  "providerInstances": {
    "codex": {
      "driver": "codex",
      "config": { "customModels": [{ "slug": "gpt-5.5", "name": "Team GPT" }] }
    }
  }
}
```

## Quote an assistant response

- **Web and desktop**: Select text in an assistant message or an expanded proposed plan and click **Cite in composer**. Click the pencil on the chip to add or edit a comment; click the chip to jump back to the source.
- **Mobile**: Long-press an assistant response or proposed plan, select text, and tap **Cite**. Tap a quote chip to edit its comment, remove it, or jump to the source.

Quoted text and comments count toward the message length limit and are preserved across copy/paste and [stashed prompts](#prompt-stash).

## Recall a sent prompt

On web and desktop, press `ArrowUp` in an empty composer to recall earlier prompts in the thread. Older prompts load as you reach them. Press `ArrowDown` to move forward. Recall restores prompt text along with thread and machine mentions. Editing a recalled prompt turns it into a normal draft.

## Suggested next prompt

Enable **Settings → Labs → Suggest next prompt** (web and desktop) to show a predicted next message in the empty composer after a Claude or Codex turn completes.

- Press `Tab` to accept or `Escape` to dismiss.
- Each suggestion uses one cached request against your plan's usage. Claude skips suggestions on the first turn and near usage limits.
- Codex requires CLI version 0.165+ (update in **Settings → Providers**). Open Claude threads pick up the setting after restarting.

## Edit an earlier prompt

On web and desktop, select **Edit from here** under a sent message to rewind the conversation to before that message and return it to the composer:

- **Revert and keep changes**: Rewinds the conversation only.
- **Revert files too**: Restores workspace files to the checkpoint before that message (including your own edits). Only available for worktree threads when no other thread or active session shares that directory.

Rewinding removes later messages from the active thread and provider history (requires provider rewind support), but cannot undo external actions or separate provider memory.

## Prompt stash

On web and desktop, press `Cmd+S` (macOS) or `Ctrl+S` (Windows/Linux) to stash the current draft and its attachments (wait for uploads to finish first). Press the same shortcut in an empty composer to restore the stash (or open the stash menu if you have multiple).

- Holds up to 100 prompts in browser storage; stashes are never auto-deleted.
- Stashes with uploaded files must be restored in their original environment. Uploads expire after 24 hours; use **Attach again** or remove expired files before sending.

## Voice input

Dictate into the composer with the microphone button or `mod+shift+d` (web and desktop). Audio stays on-device or goes only to an environment/provider you explicitly choose in **Settings → Voice**. See [Voice input](./voice-input.md) for setup, mobile dictation, and microphone priority.

## Queued messages

Queued messages appear at the end of the thread (web/desktop) or above the composer (mobile). From a queued message you can:

- **Send now**: Injects it immediately into a running turn (or moves a slash command to the front of the queue).
- **Edit**: Opens the message and its attachments in the composer without losing your existing draft.
- **Remove**: Cancels the queued message.

If you stop the agent or the server restarts, queued messages pause in order. Click **Resume** in an empty composer (or send a new message) to continue. When the provider supports native continuation, **Resume** continues without sending a new prompt.

## Commands and skills

Type `/` for commands or `$` to add a skill from the selected environment and
provider. The menu groups them under headings (Kodo, Loop, Built in, Provider commands, Skills),
each with a one-line description, including `/loop status` and `/loop stop`. On mobile, both are also available before starting a thread on
**New task**.

- Skills also appear in the `/` menu unless you disable **Settings → Chat → Show skills in slash menu** (under Advanced).
- Provider commands must start the message; T3 Code commands (like `/model`) and `$` skills work on any line.
- `/compact` reduces context usage when supported by the provider.
- `/clear` starts a fresh provider session in the same thread (earlier messages and diffs stay visible above a **New session** divider).
- After adding or changing skills, plugins, or MCP servers, run **Restart agent session** from the command palette so your next message picks up the new config.
- Turn on **Settings → Appearance → Thread details → Context window** to view reported context usage. For automatic idle compaction on Claude, see [compact long conversations](./providers-claude.md#compact-long-conversations).

## Goals

With Codex, Claude, and OpenCode 2.2.5+, send `/goal <criteria>` (for example, `/goal all tests in packages/api pass`) so the agent keeps working across turns until the goal is met.

- `/goal` shows the current goal; `/goal clear` removes it.
- Codex and OpenCode support `/goal pause` and `/goal resume` (stopping pauses the goal).
- On Claude, stopping ends the current turn but keeps the goal active for your next message.
- Sending a new goal or `/goal resume` while working interrupts the current turn unless queued; `/goal clear` and `/goal pause` interrupt only when the agent is actively working on the goal.

## Context in your message

Attached context—files, terminal excerpts, diff/file review comments, preview annotations, pull requests, and threads—appears as inline chips at your cursor. Click a chip to inspect or open its source; copy/paste and [Prompt stash](#prompt-stash) preserve chips across drafts.

- **Pull requests (`#`)**: On web and desktop, type `#` to browse recent PRs in the current repository (linked PRs appear first), type digits to match by number, or type a word to search by text.
- **Threads (`@`)**: Type `@` and part of a thread title to reference a thread on the same server (or on a linked machine when Linked environments is enabled). You can also drag threads from the sidebar onto the composer, or paste a copied thread link. The prompt carries only a reference—the agent reads the thread on demand. Dropping a thread from an unlinked environment attaches a snapshot transcript file instead.
- **Projects (`@`)**: Type `@` and part of a project name to insert its folder path. Projects on the thread's machine appear with their full paths, even outside the current workspace. This references the project folder without changing the thread's workspace; the agent's file access permissions still apply.
- **Models (`@`)**: Type `@` and part of a model or provider name (e.g. `@opus` or `@opus:opencode`) to reference a model in your prompt (such as for delegation) without changing the thread's model.
- **Images vs. files**: Images keep a thumbnail shelf above the composer plus optional inline chips; files live only as inline chips (deleting the last chip removes the file).

## Attached files

Select any file chip in a draft or sent message to preview it (syntax-highlighted code/JSON, rendered/raw Markdown/HTML/CSV/TSV, audio playback, and ZIP folder browsing up to 50 MB). Large text files show a truncated preview—save the file to read it in full.

When a preview asks for a file password, enter it and select **Unlock**. T3 Code uses the password on your device. Web and desktop can unlock supported PDF, ZIP, Office, and OpenDocument files. The mobile app can unlock ZIP attachments, and Android can unlock PDFs. Ebooks protected by DRM need a compatible reader.

## Images and videos in messages

Select an image or video attachment or link to preview it.

- **Web and desktop**: Right-click media to save it or copy its path/URL.
- **Mobile**: Long-press a thumbnail and choose **Save or share**.

File links point to the file on the environment's machine, so moving or deleting the original breaks the preview—save a copy if you need to keep it.

## Files outside the workspace

Following an agent's file link to a file outside the workspace opens it read-only. External HTML files cannot load neighboring scripts, styles, or images.

## HTML and PDF files in the file viewer

On web and desktop, HTML and PDF files open rendered (HTML previews are sandboxed from your T3 Code session; line-specific HTML links open source view). On mobile, PDFs open in the native iOS viewer or an installed Android viewer.
