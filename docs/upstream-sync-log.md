# Upstream Sync Log

## 2026-12-07

- Result: **PASS**: `kodo:check` and all 10 verification commands passed at `12879e7e40` (`kodo:verify`, `kodo:check --release`).
- Fork branch: `sync/upstream-v0.1.14`
- Fork base: `boggedbrush/KodoCode@a874ccbc22`
- Upstream range: `pingdotgg/t3code@24e77473ec..c0eed7328d` (v0.1.14), 6741 commits
- Tool: `kodo:sync` (scripts/kodo)

### Auto-resolved conflicts

- `.github/VOUCHED.td`: Kodo-owned path (.github/VOUCHED.td): upstream is not expected to ship it, ours wins
- `apps/desktop/src/app/DesktopApp.ts`: codemod-owned: only the brand codemod differs from upstream, so upstream's version is taken and the codemod re-runs
- `apps/desktop/src/backend/DesktopBackendPool.ts`: codemod-owned: only the brand codemod differs from upstream, so upstream's version is taken and the codemod re-runs
- `apps/desktop/src/backend/DesktopLocalEnvironmentAuth.ts`: codemod-owned: only the brand codemod differs from upstream, so upstream's version is taken and the codemod re-runs
- `apps/desktop/src/permissions/MacPermissionHelper.ts`: codemod-owned: only the brand codemod differs from upstream, so upstream's version is taken and the codemod re-runs
- `apps/desktop/src/ssh/DesktopSshPasswordPrompts.ts`: codemod-owned: only the brand codemod differs from upstream, so upstream's version is taken and the codemod re-runs
- `apps/marketing/package.json`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/public/robots.txt`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/assets/social-card.webp`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/de.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/en.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/es.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/fr.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/index.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/ja.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/ko.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/locales.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/pt-BR.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/ru.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/i18n/zh.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/layouts/Layout.astro`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/lib/releases.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/lib/seo.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/lib/site.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/pages/[...locale]/download.astro`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/pages/[...locale]/index.astro`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/pages/95.astro`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/pages/llms.txt.ts`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `apps/marketing/src/pages/privacy-policy.astro`: Kodo-owned path (apps/marketing/): upstream is not expected to ship it, ours wins
- `pnpm-lock.yaml`: lockfile: take upstream's, then reinstall to re-resolve Kodo's dependency changes
- `README.md`: Kodo-owned path (README.md): upstream is not expected to ship it, ours wins

### Resolved by hand

- `.github/workflows/ci.yml`
- `.github/workflows/mobile-eas-preview-fork.yml`
- `.github/workflows/mobile-eas-preview.yml`
- `.github/workflows/mobile-fingerprint-check.yml`
- `apps/desktop/gnome-extension/captureService.test.js`
- `apps/desktop/resources/installer.nsh`
- `apps/desktop/src/app/DesktopAppIdentity.test.ts`
- `apps/desktop/src/app/DesktopClerk.test.ts`
- `apps/desktop/src/app/DesktopPreReadyPlatform.test.ts`
- `apps/desktop/src/app/DesktopStartupRecovery.ts`
- `apps/desktop/src/app/DesktopUserData.test.ts`
- `apps/desktop/src/snapShot/GnomeCaptureSetup.test.ts`
- `apps/desktop/src/window/DesktopApplicationMenu.ts`
- `apps/desktop/src/window/DesktopWindow.ts`
- `apps/mobile/src/features/home/HomeScreen.tsx`
- `apps/mobile/src/features/threads/draft-thread-shell.ts`
- `apps/mobile/src/features/threads/ThreadFeed.tsx`
- `apps/mobile/src/features/threads/ThreadRouteScreen.tsx`
- `apps/mobile/src/features/threads/ThreadSettingsSheet.tsx`
- `apps/mobile/src/state/thread-model-selection.ts`
- `apps/mobile/src/state/thread-outbox-model.ts`
- `apps/mobile/src/state/thread-outbox.test.ts`
- `apps/mobile/src/state/threadOutboxDelivery.ts`
- `apps/mobile/src/state/use-thread-composer-state.ts`
- `apps/server/src/auth/RpcAuthorization.test.ts`
- `apps/server/src/cli/thread.ts`
- `apps/server/src/mcp/delegatedTaskModes.ts`
- `apps/server/src/mcp/McpHttpServer.ts`
- `apps/server/src/mcp/McpInvocationContext.ts`
- `apps/server/src/mcp/McpSessionRegistry.ts`
- `apps/server/src/mcp/McpToolAccess.test.ts`
- `apps/server/src/mcp/McpToolAccess.ts`
- `apps/server/src/mcp/OrchestratorMcpService.test.ts`
- `apps/server/src/mcp/OrchestratorMcpService.ts`
- `apps/server/src/mcp/threadAccess.test.ts`
- `apps/server/src/mcp/threadAccess.ts`
- `apps/server/src/mcp/toolkits/orchestrator/tools.ts`
- `apps/server/src/mcp/toolkits/previewControls/tools.ts`
- `apps/server/src/mcp/toolkits/project/handlers.test.ts`
- `apps/server/src/mcp/toolkits/project/handlers.ts`
- `apps/server/src/mcp/toolkits/thread/handlers.ts`
- `apps/server/src/mcp/WorktreeMcpService.ts`
- `apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts`
- `apps/server/src/orchestration-v2/Orchestrator.ts`
- `apps/server/src/orchestration-v2/ProjectionStore.ts`
- `apps/server/src/orchestration-v2/ProviderSessionManager.test.ts`
- `apps/server/src/orchestration-v2/ProviderSessionManager.ts`
- `apps/server/src/orchestration-v2/ProviderTurnControlService.ts`
- `apps/server/src/orchestration-v2/RunExecutionService.ts`
- `apps/server/src/orchestration-v2/RuntimePolicy.test.ts`
- `apps/server/src/orchestration-v2/RuntimePolicy.ts`
- `apps/server/src/orchestration-v2/ShellStream.test.ts`
- `apps/server/src/orchestration-v2/ShellStream.ts`
- `apps/server/src/orchestration-v2/testkit/fixtures/plan_questions/codex_transcript.ndjson`
- `apps/server/src/orchestration-v2/testkit/fixtures/plan_questions/grok_transcript.ndjson`
- `apps/server/src/orchestration-v2/testkit/fixtures/proposed_plan/codex_transcript.ndjson`
- `apps/server/src/orchestration-v2/testkit/ProviderReplayHarness.ts`
- `apps/server/src/orchestration-v2/testkit/ReplayRuntimeInstructions.ts`
- `apps/server/src/orchestration-v2/ThreadForkService.test.ts`
- `apps/server/src/orchestration-v2/ThreadLaunchService.test.ts`
- `apps/server/src/orchestration-v2/ThreadLaunchService.ts`
- `apps/server/src/orchestration-v2/ThreadManagementService.ts`
- `apps/server/src/orchestration-v2/ThreadStop.test.ts`
- `apps/server/src/orchestration-v2/ThreadTitleRegenerationService.ts`
- `apps/server/src/peer/PeerForwarding.ts`
- `apps/server/src/peer/PeerMcpClient.ts`
- `apps/server/src/peer/RemoteDelegation.ts`
- `apps/server/src/persistence/Sqlite.ts`
- `apps/server/src/project/AgentSessionScanner.ts`
- `apps/server/src/project/ProjectService.ts`
- `apps/server/src/provider/agentContextBudget.json`
- `apps/server/src/provider/AgentContextBudget.test.ts`
- `apps/server/src/provider/ProviderRegistry.ts`
- `apps/server/src/scheduledTasks/ScheduledTaskService.ts`
- `apps/server/src/server.ts`
- `apps/server/src/storageCleanup.ts`
- `apps/server/src/telemetry/AnalyticsService.test.ts`
- `apps/server/src/telemetry/AnalyticsService.ts`
- `apps/server/src/usage/UsageService.test.ts`
- `apps/server/src/usage/UsageService.ts`
- `apps/server/src/ws.ts`
- `apps/web/index.html`
- `apps/web/src/appInit.tsx`
- `apps/web/src/AppRoot.tsx`
- `apps/web/src/branding.ts`
- `apps/web/src/components/AppSidebarLayout.tsx`
- `apps/web/src/components/chat/ChangedFilesTree.tsx`
- `apps/web/src/components/chat/ChatComposer.tsx`
- `apps/web/src/components/chat/CompactComposerControlsMenu.tsx`
- `apps/web/src/components/chat/ComposerCommandMenu.tsx`
- `apps/web/src/components/chat/ComposerControlsBar.tsx`
- `apps/web/src/components/chat/ModelPickerSidebar.tsx`
- `apps/web/src/components/chat/QueuedRunsControl.tsx`
- `apps/web/src/components/chat/RightPanelSurfaceContent.tsx`
- `apps/web/src/components/chat/TimelineAssistantRows.tsx`
- `apps/web/src/components/chat/TimelinePendingApprovalRow.tsx`
- `apps/web/src/components/chat/useComposerProviderModel.ts`
- `apps/web/src/components/chat/useComposerSelection.ts`
- `apps/web/src/components/chat/useComposerSend.ts`
- `apps/web/src/components/ChatView.tsx`
- `apps/web/src/components/CommandPalette.tsx`
- `apps/web/src/components/CommandPaletteThemeItems.tsx`
- `apps/web/src/components/desktopUpdate.logic.test.ts`
- `apps/web/src/components/desktopUpdate.logic.ts`
- `apps/web/src/components/GitHubStarPrompt.test.ts`
- `apps/web/src/components/GitHubStarPrompt.tsx`
- `apps/web/src/components/onboarding/WelcomePage.import.browser.test.tsx`
- `apps/web/src/components/onboarding/WelcomePage.tsx`
- `apps/web/src/components/RightPanelTabs.tsx`
- `apps/web/src/components/settings/KeybindingsSettings.logic.test.ts`
- `apps/web/src/components/settings/ProjectSettingsPanel.logic.test.ts`
- `apps/web/src/components/settings/SettingsPanels.tsx`
- `apps/web/src/components/settings/settingsSearch.ts`
- `apps/web/src/components/Sidebar.logic.test.ts`
- `apps/web/src/components/Sidebar.logic.ts`
- `apps/web/src/components/Sidebar.tsx`
- `apps/web/src/components/sidebar/SidebarChrome.tsx`
- `apps/web/src/components/sidebar/updateEverything.logic.test.ts`
- `apps/web/src/components/ThreadNotificationCoordinator.tsx`
- `apps/web/src/components/ui/standalone-page.tsx`
- `apps/web/src/composer-logic.ts`
- `apps/web/src/composerDraftStore.ts`
- `apps/web/src/hooks/useHandleNewThread.test.ts`
- `apps/web/src/hooks/useHandleNewThread.ts`
- `apps/web/src/keybindings.test.ts`
- `apps/web/src/rightPanelStore.ts`
- `apps/web/src/routes/welcome.tsx`
- `apps/web/src/themePalette.test.ts`
- `apps/web/vite.config.ts`
- `docs/internals/linux-snap-shot.md`
- `docs/internals/product-analytics.md`
- `docs/README.md`
- `docs/user/composer.md`
- `docs/user/snap-shot.md`
- `docs/user/telemetry.md`
- `docs/user/thread-sidebar.md`
- `evals/mcp-tool-use/run.ts`
- `evals/README.md`
- `knip.jsonc`
- `package.json`
- `packages/client-runtime/src/operations/commands.ts`
- `packages/client-runtime/src/state/commandPermissions.test.ts`
- `packages/client-runtime/src/state/resumeThread.test.ts`
- `packages/client-runtime/src/state/threadCommands.ts`
- `packages/client-runtime/src/state/threadShell.test.ts`
- `packages/client-runtime/src/state/threadShell.ts`
- `packages/contracts/src/clientRpcPermissions.ts`
- `packages/contracts/src/environmentHttp.ts`
- `packages/contracts/src/ipc.ts`
- `packages/contracts/src/orchestrationV2.ts`
- `packages/contracts/src/rpc.ts`
- `packages/contracts/src/server.ts`
- `packages/contracts/src/settings.ts`
- `packages/provider-acp/src/server/adapter.ts`
- `packages/provider-acp/src/server/clientPolicy.ts`
- `packages/provider-core/src/server/ProviderAdapter.ts`
- `packages/provider-cursor/src/server/adapter.test.ts`
- `packages/provider-muse/src/server/adapter.test.ts`
- `packages/provider-muse/src/server/sdk.test.ts`
- `packages/provider-opencode/src/server/adapter.ts`
- `packages/provider-opencode/src/server/v2/adapter.ts`
- `packages/provider-pi/src/server/adapter.ts`
- `packages/provider-pi/src/server/mcpExtensionSource.ts`
- `packages/shared/package.json`
- `packages/shared/src/keybindingMatching.ts`
- `scripts/build-desktop-artifact.test.ts`
- `scripts/build-desktop-artifact.ts`

### Overlay re-applied

- Entries: 42 already-applied (after updating `evals-readme-prompt-enhance-row` and `agent-context-budget-loop-tools` in `kodo/overlay.manifest.ts`).
- Upgraded `scripts/kodo/brandCodemod.ts` for upstream `gt-i18n` `msg(...)` / `` msg`...` `` calls and wrapped all untranslated Kodo UI copy across `apps/web` and `apps/mobile` (`vp run i18n:check` pass, `vp run i18n:untranslated` = 0).

### Hooks and leaks

- Required hooks: 243/243 files intact.
- Leak checks: 8/8 clean.

### Checks

- `kodo:check`: PASS (0 problems).
- `vp test run` (all `verify.testFiles`): PASS
- `typecheck @t3tools/contracts`: pass
- `typecheck @t3tools/shared`: pass
- `typecheck @t3tools/client-runtime`: pass
- `typecheck @t3tools/provider-core`: pass
- `typecheck t3`: pass
- `typecheck @t3tools/web`: pass
- `typecheck @t3tools/desktop`: pass
- `typecheck @t3tools/mobile`: pass
- `typecheck @t3tools/scripts`: pass
- Audited all 26 new upstream MCP tools against `kodoReadOnlyGuard` / `McpToolAccess` (hardened `afterForwarding` and `assertBroadestAccess`; `t3_submit_output` already carries `Tool.Readonly = true`).

### Needs a human look

- new provider adapter or driver apps/server/src/orchestration-v2/testkit/CapturingCodexAdapter.ts added upstream. Check that it has a read-only enforcement entry (the server test over registered provider drivers fails if not).
- MCP tool definition(s) added upstream: ci_logs, ci_rerun, comment_on_issue, create_issue, link_issue, list_issues, list_thread_issues, pull_request_create, pull_request_list, pull_request_merge, pull_request_read, pull_request_respond, pull_request_review, pull_request_update, read_issue, set_issue_state, t3_feedback, t3_mcp_server_update, t3_mcp_servers_read, t3_submit_output, t3_theme_read, t3_theme_set, t3_thread_handoff, t3_thread_import, t3_workflow, unlink_issue. Check each against the read-only guard (apps/server/src/mcp/kodoReadOnlyGuard.ts).
- apps/mobile/src/features/home/HomeRouteScreen.tsx carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/features/home/HomeScreen.tsx carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/features/threads/ThreadDetailScreen.tsx carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/features/threads/ThreadFeed.tsx carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/features/threads/ThreadRouteScreen.tsx carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/features/threads/ThreadSettingsSheet.tsx carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/features/threads/draft-thread-shell.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/features/threads/new-task-flow-provider.tsx carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/lib/projectThreadStartTurn.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/state/thread-model-selection.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/state/thread-outbox-model.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/state/thread-outbox.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/state/threadOutboxDelivery.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/mobile/src/state/use-thread-composer-state.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/auth/RpcAuthorization.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/cli/thread.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/McpHttpServer.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/McpHttpServer.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/McpInvocationContext.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/McpInvocationContext.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/McpSessionRegistry.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/McpSessionRegistry.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/McpToolAccess.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/McpToolAccess.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/OrchestratorMcpService.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/OrchestratorMcpService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/WorktreeMcpService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/delegatedTaskModes.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/threadAccess.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/threadAccess.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/core.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/orchestrator/tools.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/preview/tools.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/previewControls/tools.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/project/handlers.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/project/handlers.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/project/tools.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/thread/handlers.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/mcp/toolkits/thread/tools.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/observability/RpcInstrumentation.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/Adapters/AntigravityAdapterV2.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/Adapters/ClaudeAdapterV2.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/Adapters/OpenCode2AdapterV2.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/DispatchModeLimit.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/OpenCode2OrchestratorV2.integration.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/Orchestrator.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ProjectCommands.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ProjectionStore.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ProjectionStore.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ProviderSessionManager.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ProviderSessionManager.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ProviderTurnControlService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ProviderTurnStartService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/RunExecutionService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/RuntimePolicy.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/RuntimePolicy.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ShellStream.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ShellStream.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadForkService.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadForkService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadImportService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadLaunchService.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadLaunchService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadManagementService.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadManagementService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadStop.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/ThreadTitleRegenerationService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/legacy/LegacyV1ThreadImporter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/runtimeLayer.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/testkit/OrchestratorScenario.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/testkit/ProviderReplayHarness.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/orchestration-v2/testkit/ReplayRuntimeInstructions.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/peer/PeerForwarding.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/peer/PeerForwarding.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/peer/PeerMcpClient.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/peer/RemoteDelegation.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/persistence/Sqlite.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/project/AgentSessionImporter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/project/AgentSessionScanner.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/project/AgentSessionScanner.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/project/ProjectService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/provider/AgentContextBudget.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/provider/ProviderRegistry.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/provider/ProviderRegistry.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/relay/AgentAwarenessRelay.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/scheduledTasks/ScheduledTaskService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/server.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/serverSettings.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/storageCleanup.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/telemetry/AnalyticsService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/usage/UsageService.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/usage/UsageService.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/workflows/WorkflowAgentLinks.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/workflows/WorkflowAgentThreads.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/workspace/TaskFolders.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/ws.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/src/ws.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- apps/server/vite.config.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/operations/commands.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/operations/commands.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/commandPermissions.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/models.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/projectEntities.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/resumeThread.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/resumeThread.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/server.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/threadCommands.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/threadShell.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/client-runtime/src/state/threadShell.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/clientRpcPermissions.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/environmentHttp.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/index.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/ipc.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/keybindings.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/orchestrationV2.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/orchestratorMcp.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/rpc.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/server.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/contracts/src/settings.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-acp/src/server/adapter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-acp/src/server/clientPolicy.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-acp/src/server/clientPolicy.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-core/src/server/ProviderAdapter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-core/src/server/orchestrationInstructions.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-core/src/server/subagentProjection.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-cursor/src/server/adapter.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-cursor/src/server/adapter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-muse/src/server/adapter.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-muse/src/server/adapter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-muse/src/server/sdk.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-muse/src/server/sdk.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-opencode/src/server/adapter.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-opencode/src/server/adapter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-opencode/src/server/v2/adapter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-pi/src/server/adapter.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-pi/src/server/mcpExtensionSource.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-pi/src/server/mcpExtensionSource.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-pi/src/server/mcpInjection.test.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/provider-pi/src/server/mcpInjection.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/shared/src/keybindingMatching.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/shared/src/keybindings.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.
- packages/shared/src/serverSettings.ts carries Kodo hooks and changed upstream. Read the diff; the hook may no longer mean what it did.

### Follow-ups

- Dependencies or the lockfile changed upstream. Reinstall (`vp i`); this tool never runs the install.

## 2026-11-12

- Fork branch: `release/kodo-0.0.2`; the layer was re-based on `rebase-v0.1.9`.
- Previous fork base: `boggedbrush/KodoCode@1cab00de94` (preserved as git tag `kodo-legacy-2026-05`)
- Upstream adopted: stable release `v0.1.9` (`pingdotgg/t3code@24e77473ec`). The layer was first developed against upstream `main` at `3a30b011c3` (2026-11-11), which is 382 commits past the release, and then re-based onto `v0.1.9` as a single squashed layer commit (`e3d1a1ba29`). Kodo tracks stable releases only, so `main` is never merged.
- Strategy change: cherry-picking upstream commits is replaced by adopting upstream wholesale. A merge commit takes the release tree and records upstream as a merge parent, so future syncs are `pnpm kodo:sync` to the next stable tag.
- Kodo layer: branding and visual design (GNOME-styled default theme), the ask, plan, code, and review interaction modes with read-only enforcement, and the prompt Enhance button, re-applied on top of the release tree. The legacy tree is at `/home/user/kodo-legacy` for reference.
- Toolchain: moved from bun/turbo to pnpm 12.14.0, Node 26.12.1, and `vp` (Vite+) 1.4.0; the release pins the same versions.
- Kodo-only features not yet re-ported at rebase time:
  - swarm mode
  - provider usage/quota polling
  - `/init`
  - in-app project folder browser
  - per-mode model/effort settings
  - review setup dialog and report card
  - Kodo desktop release/patch workflows

### Follow-up work landed in `v0.0.2`

After the initial `v0.1.9` rebase, most of the items above shipped on `main` (or were already covered by upstream `v0.1.9`):

- **Re-ported and shipped:**
  - **Per-mode model and effort settings:** default model and trait/effort slots for Ask, Plan, Code, Review, Lead / Orchestrator, and Judge.
  - **Review findings card:** structured findings card (`KodoFindingsCard`) with severity badges and "Fix in Code", plus a one-click Review action on changed-files cards.
  - **Server-side Loop:** `/loop` runs Plan → Code → Review → Judge on the server with budgets, plan approval, summaries, and lifetime savings on the Usage page.
  - **Sub-agents and pinned Orchestrator:** read-only sub-agent leads delegating to workers, a pinned cross-project Orchestrator with approval-gated `delegate_task`, Needs-you inbox, quiet-worker flag, and lead usage awareness (`t3_usage_status`).
  - **Usage and limits:** at-a-glance sidebar limit meter and `/usage` slash command on top of upstream `v0.1.9`'s **Usage → Limits** view and `/usage-limits`.
  - **GNOME and Adwaita desktop integration:** native GNOME header bar window buttons, system accent colour, Adwaita-styled dialogs, toasts, and settings lists, and the `Ctrl+/` (`Cmd+/`) shortcuts window.
  - **Kodo desktop release workflow:** `.github/workflows/kodo-release.yml` for macOS (Apple Silicon and Intel), Windows (x64), and Linux (x64 AppImage and `.deb`).
- **Covered by upstream `v0.1.9`:**
  - **In-app project folder browser:** available via **Local folder** in the command palette on web/desktop and `FolderBrowser` on mobile.
- **Still unported from legacy Kodo:**
  - `/init` slash command.
  - Pre-review setup dialog (only the Review findings card and quick Review trigger are ported).
  - Standalone background quota polling (outside **Usage → Limits** refresh and turn-end readings) and legacy patch-only release workflows.

### Re-base onto v0.1.9: dropped or changed

Layer edits that sat on code that exists only on upstream `main` (after `v0.1.9`) were dropped or re-fitted:

- `apps/desktop/src/backend/DesktopHomeOwner.ts` does not exist in the release, so its brand edit is dropped. The equivalent "Another T3 Code server ..." message lives in `DesktopBackendPool.ts` in the release and is rewritten there by the brand codemod.
- `apps/server/src/project/AgentSessionImporter.ts`: the `mode-resolver` edit lived inside `importNativeHistory`, which the release does not have (native history import of ACP sessions is a later upstream feature). The file is the release's, unchanged, and the hook is removed from the manifest. Imported threads are created with the legacy `"default"` mode, which reads as Code.
- `apps/server/src/mcp/McpToolAccess.ts`: the `afterForwarding` wrapper (with its read-only guard) is dropped; the release has no `afterForwarding`.
- `apps/web`: the release has no `resolveHostedAppChannelLabel`/`resolveWebAppStageLabel` helpers or the title-stamping Vite plugin. The Alpha stage label moved to `branding.ts` (hook `stable-build`), `index.html` carries the static title `Kodo Code (Alpha)`, the `brand-name-define` hook is dropped, and `branding.logic.ts` is the release's file.
- `apps/web/src/components/ChatView.tsx`, `chat/ChatComposer.tsx`: the release's composer has no `canSteer` prop (it derives it from `isCompacting`), so the rule that a mode picked mid-turn must not steer into the running turn is applied inside `ChatComposer` through the mode status context. The mode slash command is handled before the send guards and, as on `main`, an open question still takes the text as its answer.
- `apps/web/src/components/chat/useComposerSend.ts`: `linkCheckoutPullRequest` does not exist in the release and is not carried.
- `apps/web/src/components/AppSidebarLayout.tsx`: `useMobileSidebarSheetMounted` is `main` only and is not carried.
- `apps/web/src/components/settings/ProjectSettingsPanel.logic.test.ts`: the `scopeProjectSettingsGroup` tests belong to a later upstream fix and are not carried.
- `apps/mobile/src/state/thread-outbox-model.ts` and its test: re-fitted to the release, which has no implicit-Fast model selection; the send keeps the thread's own mode (`mode-preserve`).
- `apps/desktop/src/app/DesktopPreReadyPlatform.test.ts`: the release copies the icon out of the app bundle; the later byte-write fix is not carried.
- `scripts/build-desktop-artifact.ts`: the release's `StartupWMClass` is `t3code`; Kodo keeps its own value (the app id), which matches what Electron reports for the desktop name and is also what upstream later changed to for its own id. The window-class test was added back with the Kodo package identity assertions.

### Checks

- Re-base verification: typecheck of contracts, shared, provider-core, the provider packages, client-runtime, server, web, desktop, mobile, scripts and evals; format, lint, `kodo:check`, `kodo:apply` (no-op); tests for contracts, shared, client-runtime, provider-core and provider packages, desktop, mobile, scripts, evals, and the server `kodo`, `mcp`, `peer`, `project`, `provider`, `telemetry` and `orchestration-v2` suites; the web unit project. Known environmental failures: `browser-secret-native.test.mjs` (libsecret), two `RepositoryIdentityResolver` tests (git URL rewrite), and 5 s timeouts in three scripts tests that pass with a longer timeout. Web browser-project tests were not run (no headless Chromium shell on this machine).
- Run `pnpm kodo:status --record` after committing to write `kodo/upstream-base.txt`.

## 2026-04-28

- Fork branch: `sync/upstream-2026-04-28`
- Fork base: `boggedbrush/KodoCode@f46ba8d06b6a8fe3f4add376bc7ed46137168292`
- Upstream range reviewed: `pingdotgg/t3code@5cf83ffe8f9d5eabd1c17721bd1f9597c97d98fe..main`
- Upstream release window: no newer release tag was available through the local git remote; GitHub compare reported one new upstream `main` commit after `v0.0.22-nightly.20260427.135`.
- Fork PR: https://github.com/boggedbrush/KodoCode/pull/15

### Classification

- upstream `main` +1 commit touching `apps/web/src/rpc/protocol.ts`, `apps/web/src/rpc/wsTransport.ts`, and `apps/web/src/rpc/wsTransport.test.ts` - `SKIP`: frontend RPC transport lifecycle hardening for upstream's newer `WsTransport` session/reconnect split. Kodo's active sync branch still routes the web RPC runtime through `WsRpcAtomClient` and `createWsRpcProtocolLayer()` directly, with no local `wsTransport.ts` equivalent to patch. Importing the upstream transport split would be broader than this bounded sync and would touch visible runtime/reconnect behavior.

### Applied Changes

- None.

### Adapted Changes

- None.

### Selective Frontend Changes Ported

- None.

### Manual-Review Candidates

- Carry forward the 2026-04-24 manual-review candidates: provider model-selection option arrays, dynamic tool-call request-permission schema, and Claude session cwd resume drift.

### Skipped Changes

- Upstream frontend RPC transport lifecycle hardening: not safely applicable without the upstream `WsTransport` architecture. Protected Kodo workflow, model selector `auto` behavior, and KodoCode identity were left untouched.

### Checks

- `bun fmt` not run: the only `bun.exe` on PATH is the WinGet link at `C:\Users\Admin\AppData\Local\Microsoft\WinGet\Links\bun.exe`, and this sandbox cannot execute it (`No application is associated with the specified file for this operation`).
- `bun lint` not run: same local Bun launcher failure.
- `bun typecheck` not run: same local Bun launcher failure.

### Browser Review

- Not required: no frontend-presentational changes were applied.

## 2026-04-27

- Fork branch: `sync/upstream-2026-04-25`
- Fork base: `boggedbrush/KodoCode@f46ba8d06b6a8fe3f4add376bc7ed46137168292`
- Upstream range reviewed: `pingdotgg/t3code@ada410bccff144ce4cfed0e2c6e18974b045f968..5cf83ffe8f9d5eabd1c17721bd1f9597c97d98fe`
- Upstream release window: `v0.0.22-nightly.20260427.135`
- Fork PR: https://github.com/boggedbrush/KodoCode/pull/14

### Classification

- `5cf83ffe` `fix(release): use configured node for smoke manifest merge (#2364)` - `SKIP`: release-smoke tooling fix for an upstream Windows updater-manifest merge block that is not present in Kodo's current `scripts/release-smoke.ts`. Cherry-pick conflicts because the fixed invocation has no local equivalent to patch, and importing the surrounding upstream release-smoke coverage would be broader than this bounded sync.

### Applied Changes

- None.

### Adapted Changes

- None.

### Selective Frontend Changes Ported

- None.

### Manual-Review Candidates

- Carry forward the 2026-04-24 manual-review candidates: provider model-selection option arrays, dynamic tool-call request-permission schema, and Claude session cwd resume drift.

### Skipped Changes

- `5cf83ffe` release-smoke configured-Node fix: not applicable without the upstream Windows updater-manifest merge block.

### Checks

- `bun fmt` passed.
- `bun lint` passed with two existing warnings in `apps/server/src/os-jank.ts` and `apps/server/src/persistence/Layers/ProjectionThreads.ts`.
- `bun typecheck` passed.

## 2026-04-25

- Fork branch: `sync/upstream-2026-04-25`
- Fork base: `boggedbrush/KodoCode@f46ba8d06b6a8fe3f4add376bc7ed46137168292`
- Upstream range reviewed: `pingdotgg/t3code@ada410bccff144ce4cfed0e2c6e18974b045f968..ada410bccff144ce4cfed0e2c6e18974b045f968`
- Upstream release window: no new upstream `main` commits after the 2026-04-24 reviewed endpoint.
- Fork PR: https://github.com/boggedbrush/KodoCode/pull/14

### Classification

- No new upstream commits to classify. The latest fetched upstream `main` remains at `ada410bccff144ce4cfed0e2c6e18974b045f968`, which was already reviewed in the 2026-04-24 sync entry.

### Applied changes

- None.

### Adapted changes

- None.

### Selective frontend changes ported

- None.

### Manual-review candidates

- Carry forward the 2026-04-24 manual-review candidates: provider model-selection option arrays, dynamic tool-call request-permission schema, and Claude session cwd resume drift.

### Skipped changes

- None newly skipped in this run.

### Checks

- `bun fmt` passed.
- `bun lint` passed with two existing warnings.
- `bun typecheck` passed.

## 2026-04-24

- Fork branch: `sync/upstream-2026-04-24`
- Fork base: `boggedbrush/KodoCode@40cd204092a3de25d5592de74cf99c689d8fa6d7`
- Upstream range reviewed: `pingdotgg/t3code@b0b7b38da1dc4b19833d13f84eb907b1e2adfb63..ada410bccff144ce4cfed0e2c6e18974b045f968`
- Upstream release window: `v0.0.21-nightly.20260423.101..v0.0.21/main@2026-04-23`
- Fork PR: https://github.com/boggedbrush/KodoCode/pull/13

### Classification

- `8d1d699f` `Refactor provider model selections to option arrays (#2246)` — `MANUAL REVIEW`: broad provider model-selection schema, settings, migration, server, shared, and web rewrite. It includes a new model-selection migration and visible composer/settings behavior, so it needs a dedicated adaptation pass rather than this bounded sync.
- `d5b7690f` `Exclude subscribe RPCs from latency tracking (#2313)` — `SKIP`: web/runtime latency-state behavior only; preserve Kodo-owned frontend behavior in this backend/runtime sync.
- `0ee302e2` `fix(request-permission): add dynamic_tool_call to command request (#2311)` — `MANUAL REVIEW`: protocol/contract request-permission shape change tied to runtime event semantics. It should be reviewed with the Codex app-server protocol surface before import.
- `0d55a428` `fix(web): ignore stale runtime projection snapshots (#2301)` — `SKIP`: frontend runtime projection handling; keep Kodo-specific session UX untouched in this pass.
- `188df6da` `Fix Claude session cwd resume drift (#2292)` — `MANUAL REVIEW`: valuable backend/runtime fix, but it touches Claude provider resume behavior and adapter tests. Defer for a focused provider-session adaptation with local validation.
- `00b5c3e1` `Add task sidebar auto-open setting (#2314)` — `SKIP`: user-visible settings/sidebar UX.
- `ada410bc` `chore(release): prepare v0.0.21` — `SKIP`: release/version churn only.

### Applied changes

- None. No reviewed upstream commit was safe to cherry-pick directly without importing broad provider schema churn or Kodo-owned frontend/settings behavior.

### Adapted changes

- None.

### Selective frontend changes ported

- None.

### Manual-review candidates

- `8d1d699f` Provider model selections to option arrays: dedicated schema/settings migration review required.
- `0ee302e2` Dynamic tool-call request-permission schema: protocol compatibility review required.
- `188df6da` Claude session cwd resume drift: focused provider-runtime adaptation and tests required.

### Skipped changes

- `d5b7690f` Subscribe RPC latency tracking: web runtime-state behavior.
- `0d55a428` Stale runtime projection snapshots: web runtime projection behavior.
- `00b5c3e1` Task sidebar auto-open setting: settings/sidebar UX.
- `ada410bc` Release prep: version churn.

### Checks

- `bun fmt` not run: this run only updated the sync log through the GitHub connector, and the local shell cannot fetch/write Git metadata due repository ACL restrictions.
- `bun lint` not run: same environment restriction.
- `bun typecheck` not run: same environment restriction.

## Prior Sync History

Detailed entries for 2026-04-17 through 2026-04-23 are preserved in the previous sync branch history and PR discussion at https://github.com/boggedbrush/KodoCode/pull/7. This run moved the active sync branch to `sync/upstream-2026-04-24` and recorded the current upstream review window here.
