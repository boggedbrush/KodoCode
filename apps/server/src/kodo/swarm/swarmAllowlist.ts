// The only in-app tools the Orchestrator may call: read status across projects and threads (and its usage), and start
// work through delegate_task. Everything else an agent could do (edit, run, launch threads, change
// projects, schedule, open a browser or a worktree) is refused at the tool door (mcp/kodoSwarmGuard.ts).
export const KODO_ORCHESTRATOR_TOOLS: ReadonlySet<string> = new Set([
  "t3_project_list",
  "t3_project_read",
  "t3_thread_list",
  "t3_thread_search",
  "t3_thread_read",
  "task_status",
  "task_cancel",
  "t3_usage_status",
  "delegate_task",
  "t3_swarm_board_post",
  "t3_swarm_board_read",
  "t3_swarm_plan_set",
]);

export const kodoSwarmToolRefusal = (toolName: string): string =>
  `${toolName} is not available to Shō (将). It can read projects, threads and usage, coordinate on the shared board, and start work with delegate_task in a project the person names.`;
