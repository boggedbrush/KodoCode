# Shō (将)

**Shō (将)** is your cross-project orchestrator: one conversation pinned as the first row of the
thread list. Ask it what is running, what changed, or to start work in a project. It reads status
anywhere, coordinates on the shared **Swarm** board, and never edits files or runs commands itself.
Opening **Shō (将)** and turning on **Sub-agents** on a regular thread are separate actions.

## Swarm panel

Click **Swarm** in the delegation bar on **Shō (将)** or any **Sub-agents** lead thread to open
the 4-panel Swarm side pane:

- **Overview** — shows the active goal, aggregate task progress, outcome-grouped **Threads** with
  expandable task checklists and member badges, and **The team**.
- **Board** — chronological shared message board (`#seq`, `@author → @mentions`, search/filter)
  where agents and you can post updates directly (`t3_swarm_board_post`, `t3_swarm_board_read`).
- **Members** — searchable roster of active members and collapsible **Retired** workers; click any
  member to jump straight into their thread.
- **Graph** — interactive timeline replay scrubber with **Hive** (honeycomb view centered on
  **Shō (将)** / Lead) and **Mentions** (directed `@mention` graph with `Hide inactive` and
  `Expand @all`).

## Open Shō (将)

Click **Shō (将)** at the top of the thread list. The dot beside it is grey when it is idle,
blue while it works, and amber when it needs you. It is blue while the Orchestrator itself is
running and also while any worker it started is running, even after the Orchestrator has finished
its turn. It is amber for an approval or a question from the Orchestrator or from one of its
workers, including the card that asks whether a worker may start. With the sidebar closed, the dot
alone stays at the top left of the window; click it to open the conversation. A second line under
the title says why it needs you (**Start approval**, **Approval**, **Worker approval**,
**Question**, **Usage limit** with its reset, or **Error**), or what it is doing: **Working 3m**
(whole minutes, updated once a minute) and **waiting on 2 workers**. You can also use
**Open Shō (将)** in the command palette, and bind a key to `orchestrator.open` in **Settings →
Keybindings**. On mobile it is the first row of the thread list, and it scrolls away with the list.

Notifications for the Orchestrator work like any thread's, so a question it asks reaches you even
when the window is in the background.

It is made the first time you open it, in its own folder under your T3 data directory, and it
does not appear in the thread or project lists. If its model cannot receive the T3 tools (an agent
that does not mount them), the row shows a warning with the reason, and so does Settings. The
conversation's title is always **Shō (将)**; it is never renamed.

There is one per environment: the window shows the one on its primary environment, and mobile the
one on the environment you selected. The Orchestrators of other environments you have linked are not
shown in this window, and neither are their workers' conversations; open that environment's own
window to use them.

## Needs you

The inbox icon at the right of the row counts everything waiting on you across the Orchestrator,
the workers it started, threads that lead sub-agents, and their workers: start cards, approvals,
questions, and workers marked quiet. Click it, or use **Show what needs you** in the command
palette (bind a key to `orchestrator.needsYou`; none is set). **Open** jumps to the thread. A short
approval can be answered right there with the same **Approve** and **Decline** its own card has; a
long one asks you to open the thread and read it all first. On mobile, the **waiting** label on the
row opens a list that jumps to each thread.

A worker is **quiet** when its turn is running and has shown no activity for the time set in
**Settings → Threads → Quiet worker time** (five minutes by default, 0 turns it off). Time spent
waiting for your answer does not count. It is only a flag, shown in the inbox, on the lead's line
under the header and on the worker's own; nothing is stopped or restarted.

## Usage

The Orchestrator and every sub-agents lead are given a short line with each message: for each
provider they and their workers can use, how full its limit windows are and when they reset (or
"unknown" when the reading is missing or more than two minutes old), what this conversation has
spent so far, and the percent at which starting work is refused. They can read the detail with
`t3_usage_status`. They are told to check it before starting work, to prefer fewer, larger tasks
when usage is high, to tell you and stop near the limit, and never to retry a refusal. A refusal
names the used percent, the limit and when the window resets.

## What it does

- **Reads.** It can list projects and threads across all of them, search them and read one.
- **Starts work, after you approve it.** Only with `delegate_task`, in a project you name. When it
  wants to start a worker, nothing starts. A card appears in the Orchestrator conversation naming the
  project, the mode the worker would run in (it runs on that mode's model from Settings, or the
  project's default model if that is not available), and the whole request, with **Approve** and
  **Decline**. A long request shows its first lines, and **Show all** opens the rest; the worker
  gets exactly the text on the card, and a request too long to read on a card (over 32,000
  characters) is refused. Only one card is open at a time. Only you can answer it: not the
  Orchestrator and not any other agent. Declining tells the Orchestrator it was refused. Stopping the Orchestrator's turn withdraws the card. This is a
  rule of the server, not a request in the Orchestrator's instructions, so it holds whatever the
  model does. **Settings → Threads → Orchestrator → Ask before the Orchestrator starts work** turns
  it off, and then workers start at once. Agents cannot change that setting through the app's tools.
- **Its workers are ordinary threads.** A worker is a thread in the project it works in, in the
  project's own folder. It shows in that project's thread list, with the same marker a sub-agent
  has, so you can see it running and stop it there. The Orchestrator's conversation shows what it
  and its workers have used, as a lead's does.
- **Limits.** The workers run on the model of their mode in the project they start in (the Code model
  for a Code worker), never one the Orchestrator picks, and a provider turned off for that project is
  refused. At most the worker limit in **Settings → Threads** (the one sub-agents use) run at once: three by
  default, up to six. Its permission mode is Supervised, so a worker's approvals come back to you in
  the Orchestrator conversation, and the dot turns amber. It cannot start a loop, schedule anything, or
  use a browser, and no other agent can write to its conversation or see it in their project and
  thread lists.
- **Stop all.** While workers run, the Orchestrator conversation shows a banner with **Stop all**. It
  ends every worker the Orchestrator started and leaves its own turn going.
- **It answers when asked.** It does not watch or report on work by itself.

## Settings

**Settings → Threads → Shō (将)** has:

- **Show Shō (将)** turns the row off and hides the command; it does not stop Shō (将),
  and a conversation you reach another way still answers. It waits while workers are
  running, a turn is in progress or a question is open, with the reason shown, because turning the
  row off would hide the way to stop or answer them. The conversation is kept.
- **Ask before Shō (将) starts work**, on by default, as above.
- **Reset conversation** starts the Shō (将) conversation again from nothing. It is refused while
  workers are running or a turn or a question is open. It also repairs Shō (将) if its
  conversation or its folder was lost: opening it again makes them anew. Work its workers already did
  is not touched.
- Its model, the **Lead / Shō (将)** model under **Models by mode**. They are the same setting,
  and it follows the default model until you set it.
