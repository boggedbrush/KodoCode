# Messages and context

Give the agent a task in the composer. Add files, quote a previous response, or
include a skill when the task needs more context.

Messages can contain up to 120,000 characters. Longer drafts stay in the composer
so you can shorten them or split them into several messages.

Pasting 32 KiB or more of text adds that fragment as a text-file attachment so
the agent can inspect it without filling the model context. A smaller paste also
becomes an attachment when inserting it would exceed the message limit. On a
hardware keyboard, use `Cmd+Shift+V` on Apple devices or `Ctrl+Shift+V` elsewhere
to keep a large paste editable in the composer instead.

## Formatting

The composer writes Markdown and shows it styled as you type. When your cursor
is on styled text, its Markdown shows instead, such as `**bold**`, and the
markers edit like any other text: delete them to remove the style, or change
`**` to `*` for italic. The style updates when your cursor leaves. To write
plain Markdown with no styling, turn off **Settings → Chat → Rich text
composer**. Lines starting with `- `, `1. `, `- [ ] `, `> `, `# ` or `---`
become lists, task lists, quotes, headings and rules; ` ``` ` followed by Enter
opens a code block. What you typed is what the agent receives, markers and
numbering included, and `#1234` without a space still looks up a pull request.

Some styled text containing or touching literal Markdown characters, such as a
bold `path\` or `2*3`, keeps its styling without showing markers. Use formatting
shortcuts or turn off rich text to edit the formatting of those ranges.

Enter sends. In a list or quote, **Shift+Enter** continues it, and Shift+Enter
on an empty line moves out one level, then leaves it; **Tab** nests a list item
under the one above and **Shift+Tab** moves it back out (outside a list it
switches the [mode](#modes)). In a code block, Enter
starts a new line at the current indentation, **Tab** and **Shift+Tab** indent
the selected lines, and a closing ` ``` ` followed by Enter, or two blank lines
at the end, leave the block. **Backspace** at the start of a code block turns it
back into plain lines. Choose the language in a code block's corner to change
it. Very large code blocks are shown without syntax highlighting.

## Attach files

Attach up to 100 files per message. Each image can be up to 10 MiB, with at most
80 MiB of images in one message. Other files, including videos, can be up to
50 MiB each, subject to the environment's upload support and limit. The agent
receives them on the environment's machine. Provider and model limits still
apply, including images already in the conversation. A video attachment gives
the agent a file path; only [Antigravity](./providers-antigravity.md#skills-and-attachments)
sends supported videos to Gemini models as video.

Uploads begin when you add an attachment. All uploads must finish before the
message can send. Retry or remove a failed upload. On web and desktop, reloading
before an upload finishes requires you to attach that file again.

You can drag or paste images into the web or desktop composer. HEIC and HEIF
photos are converted to JPEG there and when selected from the mobile photo
library; photos over the image limit are also resized to fit. On mobile, you can
also send files to T3 Code through another app's system share sheet.
On Android, you can also drag images from another app into the message input
in split screen.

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

On web and desktop, choose **Settings → Chat → Follow-up behavior** to queue
new messages for a later turn or steer the running turn immediately. The setting
applies to this client; already queued messages keep their place. Queued messages
are saved on the server and can be edited or removed before they send.
When Enter sends, `Cmd+Enter` on macOS or `Ctrl+Enter` on Windows and Linux uses
the opposite action: it steers when your default is Queue and queues when your
default is Steer.
If your **Send shortcut** requires `Cmd+Enter` or `Ctrl+Enter`, that shortcut uses
your default follow-up behavior; add **Shift** to use the opposite action. This
applies only to multiline messages when you choose the multiline send option.

Use `Cmd+Shift+Enter` on macOS or `Ctrl+Shift+Enter` on Windows and Linux to send
the oldest queued message as a steer. This leaves the current draft intact and
requires an active turn that supports steering. If that shortcut sends the opposite
action for your draft, move focus outside the composer to steer the queued message. Change
`thread.steerQueuedMessage` in **Settings → Keybindings** to use another shortcut.

Press `Option+Up` on macOS or `Alt+Up` on Windows and Linux with the cursor at the
start of the composer to edit the most recently queued message. Change
`thread.editQueuedMessage` to use another shortcut.

Mobile has the same choice under **Settings → Chat**. While a turn is
running the send button shows which action it will take. Long-press it to use the
other action for a single message. From a hardware keyboard, `Cmd+Return`
(`Ctrl+Return` on Android) uses the other action, or `Cmd+Shift+Return`
(`Ctrl+Shift+Return`) when Return inserts a new line. The button only offers
Steer when the running agent supports it.

## Queue messages offline on mobile

Mobile keeps local copies of draft attachments, so you can preview them and queue
messages while disconnected. Uploads resume when you reconnect. Drafts and queued
messages survive app restarts. Signing out of T3 Connect keeps that work on your
device until you sign back into the same account.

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

## Custom models

On web and desktop, use Settings → Providers → **Models** to add an unlisted model with a custom
name and options. Only options supported by the provider integration affect turns. Antigravity
uses its account catalog and does not support custom models.

To rename a built-in model on every client, edit the server's `settings.json` in its `userdata`
directory. Add a custom model entry with the built-in model ID and a new name under that provider
instance:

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

## Model defaults

T3 Code remembers your provider, model, and model options for new threads. A
project's configured model takes precedence; resetting that project setting
returns to the remembered selection.

Leaving reasoning level or service tier unset uses the provider's own configuration.

## Quote an assistant response

On web and desktop, select text within one assistant response and choose
**Cite in composer**. You can add a comment about the quote and write instructions
around it.

Select the quote in a draft or sent message to return to its source. If the source
is unavailable or has changed, the saved quote remains readable.

The chip shows your comment when it has one, or a short quote preview otherwise. Use the pencil
button to add or change the comment. To remove the citation, place the caret beside its chip and
delete it like other inline context. Copying, reloading, and restoring a
[stashed prompt](#prompt-stash) keep each comment
with its quote, and sending tells the agent which words were quoted and which comment you wrote.
The quoted text and comment count toward the message limit.

Mobile displays saved quotes and comments, but does not create citations or
navigate to their sources.

## Recall a sent prompt

Press `ArrowUp` in an empty composer to bring back the last prompt you sent in this thread. Press
`ArrowUp` again to go further back, and `ArrowDown` to come forward. Moving forward past the newest
prompt clears the composer. Recall walks the prompts loaded in the thread. Attachments, terminal
context, and other extras from the original message are not restored, only the text you typed. A
composer that holds an attachment or a picked element does not count as empty.

When the composer has text, the arrow keys move the caret as usual. Recall takes over only while
the text is an unedited recalled prompt, with the caret on the first visual line for `ArrowUp` or
the last visual line for `ArrowDown`, counting wrapped lines. Editing a recalled prompt turns it
into a normal draft.

## Suggested next prompt

Turn on **Suggest next prompt** in Settings > Labs. After a Claude or Codex turn completes, the
empty composer shows a predicted next message. Press `Tab` to fill it in, then edit or send it, or
press `Escape` to dismiss it. Each suggestion is one extra request that reuses the turn's prompt
cache, so it uses a little of your plan's usage. Claude skips suggestions on the first turn of a
thread and near usage limits. Codex needs version 0.165 or later; if T3 Code manages
Codex, update it in Settings > Providers. Codex follows a change to the setting at once; open Claude
threads follow it after they restart. Suggestions show on web and desktop.

## Edit an earlier prompt

On web and desktop, choose **Edit from here** beneath a sent message to rewind
the conversation to before that message. Choose **Revert and keep changes** to
leave workspace files as they are, or **Revert files too** to put the workspace back
to its checkpoint from before that message. That also undoes edits you made yourself.
File restore is only offered for threads running in a worktree, and it is
refused when another thread or agent session also uses that directory, a folder
inside it, or a folder that contains it, since
restoring would erase their changes. A thread that works in the project directory
rewinds the conversation only. The selected prompt and its attachments return to the composer for editing and
resending. Any unsent draft stays above the restored prompt.

This removes the selected message and later conversation from the active thread
and provider history. It does not undo external actions or separate provider
memory. The action is available only when the provider supports rewind.

## Prompt stash

On web and desktop, press `Cmd+S` on macOS or `Ctrl+S` on Windows and Linux to save
the current prompt and its attachments for later. Wait for uploads to finish first.
With an empty composer, the same shortcut restores a single stash or opens the
stash menu when there are several.

Stashes containing uploaded files must be restored in their original environment.
Those files are retained for 24 hours. After an upload expires, restore the prompt
and use **Attach again** or remove the missing file before sending.

## Voice input on web and desktop

Use the composer's microphone or `mod+shift+d` to dictate into your draft. Audio
is transcribed on an environment you choose in **Settings → Voice**; nothing is
sent until you choose one. See [Voice input](./voice-input.md).

## Voice input on mobile

Use the composer's microphone to record, then confirm to transcribe. Text is
inserted where your selection was when recording started, ready for you to review
and edit before sending.

By default, audio stays on the phone. Local transcription needs a supported iPhone
with iOS 26 or later, or Android 12 or later with compatible Google speech services.
To use a paired environment instead, open **Settings → Voice → Transcribe on**,
choose the environment, and confirm. Finished recordings go only to that environment,
even when a draft belongs to another one. This also works on phones without local
speech recognition. If the chosen environment disconnects, dictation stops; it never
switches hosts. Choose **This device** to revoke access and discard pending audio.
For [cloud dictation](./voice-input.md#choose-where-audio-goes), open **Cloud providers**
under the environment in **Settings → Voice** and confirm which provider may receive recordings.
On Android, keep T3 Code open while recording and transcribing.

On-device dictation may need a network connection to download a speech model the
first time. After that it works offline for that language. iPhone dictates in the
first of your preferred languages (**Settings → General → Language & Region**)
that Apple’s speech model supports. If none is supported, it tries the app’s
language. Android transcribes on the device while you
record and finishes after you stop. Recordings can be up to five
minutes long. Canceling or an audio interruption discards the recording and
preserves your existing draft. Navigating to another screen keeps dictation active;
use the floating controls to finish or cancel. While recording, the screen stays
awake; it can sleep normally once recording stops.

Choose a preferred order in **Settings → Voice**. Voice input requests the first
connected microphone in the list. The list mixes kinds (built-in, other wired, other
Bluetooth, and CarPlay on iOS) with wired and Bluetooth devices you have dictated
with, listed by name. Drag to rank them together:
for example, put **Other Bluetooth** above your AirPods so a new headset is preferred
while the AirPods microphone stays low. By default, CarPlay comes after the built-in
microphone on iOS. Swipe a device left to forget it. Android may use another input
when the preferred microphone cannot be routed. Devices with the same name may share
a saved preference, but simultaneous same-name inputs remain separately selectable.

T3 Code deletes the temporary recording from your phone after transcription or
cancellation. The transcript stays in your draft until you send the message to the agent.

## Queued messages

On web and desktop, the composer shows **Interrupt** while the agent is working and the draft is
empty. Adding text or attachments replaces it with a send button that shows your
[Follow-up behavior](#send-while-the-agent-is-working): a queue icon for Queue or a steer arrow for
Steer. Click it or press your send shortcut to use that action. Hold `Cmd` on macOS or `Ctrl` on
Windows and Linux to switch the button to the opposite action, then click, or use the opposite-action
shortcut described above.

On web and desktop, queued messages appear at the end of the thread as dashed messages that have
not been sent yet. On mobile they appear above the composer. Each shows its text and any attached
images. **Send now** sends a message right away, into the running turn if there is one. You can
also edit or remove it.

If you stop the agent or the server restarts, queued messages keep their order and are held.
Press **Resume** in an empty composer to continue. **Resume** also continues a stopped
run or one that hit a usage limit, even with nothing queued. Sending a new message also resumes the queue, unless it steers a turn that is already
running. You can edit or remove held messages without starting them.

The pencil on a queued message opens it in the composer for editing. The original message
stays in the queue until you save, and it is highlighted while you edit. The message's
attachments appear above the text with a remove control, and new images can be added the usual way.
The checkmark saves the queued message in place; **Cancel** next to it leaves it unchanged. Whatever
you had typed in the composer before starting the edit is restored afterwards. If the queued
message starts or is removed while you are editing, the edit ends: changed content moves into the
composer when it is empty, and is discarded otherwise.

## Commands and skills

Type `/` for commands or `$` to add a skill from the selected environment and
provider. The menu groups them under headings (Kodo, Loop, Built in, Provider commands, Skills),
each with a one-line description, including `/loop status` and `/loop stop`. On mobile, both are also available before starting a thread on
**New task**.

The slash menu also includes skills unless you turn off **Settings → Chat →
Show skills in slash menu**, under Advanced. Only skills enabled for the provider are listed.

After you add or change skills, plugins, or MCP servers, use **Restart agent
session** in the command palette on web and desktop. The conversation continues,
and your next message starts the agent again with the new setup.

Provider commands must start the message to run. T3 Code commands such as
`/model` and skill mentions work on any line.

Send `/compact` in an existing conversation to reduce context usage when the
provider supports it.

Send `/clear` on its own, or pick it from the slash menu, to start a fresh session
in the same thread. Your next message goes to a new provider session that doesn't see the
earlier messages, and the thread marks where it began with **New session**.
Earlier messages and diffs stay in the thread. Dismiss the notice above the
composer to keep the current session instead.

On web and desktop, turn on **Context window** in **Settings → Appearance →
Thread details** to see context usage in the thread details card. It appears
once the provider reports usage.

Claude instances can also compact idle threads for you. See
[compact long conversations](./providers-claude.md#compact-long-conversations).

## Goals

With Codex, Claude, and OpenCode 2.2.5 or later, send `/goal` followed by what "done" means, for example
`/goal all tests in packages/api pass`. The agent keeps working across turns
until it judges the goal met. The thread shows **Goal** while it works, and a
line at the end of the thread (above the composer on mobile) shows the goal and
its progress.

- `/goal` alone shows the current goal. `/goal clear` removes it.
- Codex and OpenCode also support `/goal pause` and `/goal resume`. Stopping
  their goal pauses it. Codex also pauses when its work ends without meeting the goal.
- Stopping Claude ends the current turn, but the goal stays set. Claude checks it
  again at the end of your next message.
- Sending a new goal, or `/goal resume`, while the agent works stops the current
  turn and starts the goal, unless you queue it. `/goal clear` and `/goal pause`
  stop the turn only when it is working on the goal. Other goal commands wait for
  the turn to end.

## Context in your message

Context you attach lands where your cursor is, as a chip inside your text: a terminal excerpt,
a review comment from a diff or file, a preview annotation, or a file. You can type before and
after a chip, move it by cutting and pasting, and delete it like a character. Hover a chip for
its brief details. Select a terminal excerpt to open its captured output, or select a review
comment, picked element, or preview annotation to open its full details. Chips read as "Terminal
excerpt, Terminal 1 lines 3-4" and similar to screen readers.

A pull request appears as its icon and number. Its color reflects whether it was open, draft,
merged, or closed when it was attached. Select it to inspect the captured title and branches,
then choose **Open pull request** to visit the pull request. On web and desktop, type `#` to browse the newest
pull requests in the current project's repository. Pull requests linked to the thread are included
from any repository and listed first, after any exact number match. Continue typing digits to filter the recent list
by any part of its pull request numbers. A complete number is also resolved directly, even when that
pull request is older than the recent list. Type a single word after `#` to search pull requests in
the repository by text. Choose a result to insert it as a chip.

Another thread can be context too. Type `@` followed by part of its title to pick one from
the same server, or from a machine it links to while the Linked environments beta is on; those
show the machine's name. On web and desktop you can also drag a thread out of the sidebar and
drop it on the composer; a multi-selection drops together. On any client, **Copy thread** copies a
link to the thread that pastes into a composer as its chip. The chip shows the thread's
current title and opens it when selected. Your prompt only carries a reference: the agent reads the thread's
history on demand, so attaching a long thread costs nothing until the agent looks. Attaching a
thread does not change it, and the agent cannot send messages to it unless you ask.

A thread from a linked machine, picked, pasted or dropped, stays a reference that the agent reads
on that machine. A pasted link to a thread on any other machine stays a link. Dropping a thread
from any other environment attaches a saved transcript file. The source
environment must be connected and up to date. The transcript includes the visible history and
saved text context at the time of the drop; later messages and the contents of attached files
are not copied. The agent can read the saved transcript after the source disconnects. Normal
file attachment limits apply.

Type `@` and part of a model or provider name, such as `@opus`, to name that model for the
agent, for example when delegating. It does not change the thread's model. Join words with
`:`, `/` or `-`, as in `@opus:opencode`.

Images keep their thumbnail shelf above the text and also get a chip at your cursor, so you can
say exactly which image you mean. Deleting an image chip leaves the image on the shelf; removing
the thumbnail asks first when the image is still mentioned in your text, then removes both. Files
exist only as chips: deleting a file's last chip removes the file from the message.

Copy text that holds chips and paste it into another draft, in the same thread or another one,
and the chips come along with what they point to. Images and files are fetched again from the
environment they came from; while that happens the chip shows a dashed outline, and if it cannot
complete T3 Code tells you and leaves the chip for you to remove or replace. A chip whose
context is no longer available shows the same dashed outline; hover it for what to do.

Copying a message with the copy button, or copying text out of it, gives other apps readable
Markdown with a link in place of each chip. Older messages that were sent before chips still
show their context. Stashing a prompt keeps its chips and what they point to; restoring brings
them back.

On mobile, tap a chip to inspect its content. File references open the current file; attached
files show the copy that was attached to the message.

## Attached files

Select a file chip in your draft or a sent message to preview it. Code and JSON use syntax
highlighting; Markdown, HTML, CSV, and TSV offer rendered and raw views. Audio files have
playback controls. Large text files show a limited preview; save the file to read it in full.

On web and desktop, files open beside the conversation with the same controls as a workspace
file: a header row with the view toggle, **Copy contents** and **Save file**. On mobile, documents
open in the same file screen as workspace files; its menu holds **Copy contents**, **Save or
share** and **Open in file viewer**. Pictures, videos and PDFs keep their native viewers, and
other document formats such as Word or Pages open in the device's own viewer when it has one.
If nothing on the device can show a format, save or share it to open it elsewhere. A ZIP up to
50 MB opens as a folder list on every surface; on mobile, select a file inside it to preview,
save, or add it to chat.

## Images and videos in messages

Select an image or video attachment or link to preview it. Playback support depends
on your browser or device; save an unsupported video to open it in another app.

On web and desktop, right-click media to save it or copy its path or URL. On mobile,
touch and hold an image or video thumbnail and choose **Save or share**. On iOS,
return to the thumbnail to open this menu after watching a full-screen video.

File links refer to the environment's machine, including when you connect remotely.
Previews use the original file, even outside the workspace. Moving or deleting it
can break the preview, so save a copy if you need to keep it.

## Files outside the workspace

Follow an agent's file link to read a report or other file outside the workspace.
These files open read-only. An HTML file outside the workspace cannot load scripts,
styles, or images from neighboring files.

## HTML and PDF files in the file viewer

On web and desktop, HTML and PDF files open as rendered pages. Switch an HTML
file to source view to read its markup; a link to a specific line opens source
automatically. HTML previews cannot access your T3 Code session.

The file viewer recognizes images, HTML, and PDF files by their filename extension,
including filenames or folders containing `#` or `?`.

On mobile, select a PDF attachment or link to open it. iOS uses the native viewer;
Android opens a compatible installed file viewer.
