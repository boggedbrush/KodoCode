// Graph tab for Swarm: timeline replay scrubber + Hive honeycomb & Mentions directed graph.
import type { KodoSwarmSnapshot } from "@t3tools/contracts";
import { projectKodoSwarmTimeline, type KodoSwarmHiveHex } from "@t3tools/shared/kodoSwarmBoard";
import { ChevronLeftIcon, ChevronRightIcon, PauseIcon, PlayIcon, SkipBackIcon } from "lucide-react";
import { useEffect, useState } from "react";

import { cn } from "~/lib/utils";
import { SwarmBadgeIcon, SwarmProviderOrEmojiGlyph } from "./SwarmIcons";
import { T, Var, useGT } from "gt-react";

type GraphMode = "hive" | "mentions";

function hexPoints(cx: number, cy: number, r: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 6; i += 1) {
    const angle = (60 * i * Math.PI) / 180;
    pts.push(`${(cx + r * Math.cos(angle)).toFixed(1)},${(cy + r * Math.sin(angle)).toFixed(1)}`);
  }
  return pts.join(" ");
}

function shortHexTitle(title: string): string {
  const trimmed = title.trim();
  if (trimmed.length <= 14) return trimmed;
  const words = trimmed.split(/\s+/);
  if (words.length >= 2) {
    const twoWords = `${words[0]} ${words[1]}`;
    if (twoWords.length <= 14) return twoWords;
  }
  const first = words[0] ?? trimmed;
  return first.length <= 14 ? first : `${first.slice(0, 13)}…`;
}

function hexStroke(hex: KodoSwarmHiveHex): string {
  if (hex.activePulse) return "var(--info)";
  if (hex.status === "done") return "var(--success)";
  if (hex.status === "needs-you") return "var(--warning)";
  if (hex.status === "working") return "var(--info)";
  return "currentColor";
}

export function SwarmGraphTab(props: {
  readonly snapshot: KodoSwarmSnapshot;
  readonly onSelectMember: (handle: string) => void;
}) {
  const gt = useGT();
  const { snapshot } = props;
  const maxSeq = snapshot.posts.length > 0 ? snapshot.posts[snapshot.posts.length - 1]!.seq : 0;

  const [mode, setMode] = useState<GraphMode>("hive");
  const [atSeq, setAtSeq] = useState<number | null>(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [hideInactive, setHideInactive] = useState(false);
  const [expandAll, setExpandAll] = useState(false);

  const effectiveSeq = atSeq === null ? maxSeq : Math.min(atSeq, maxSeq);
  const isAtLive = atSeq === null || atSeq >= maxSeq;

  // oxlint-disable-next-line t3code/no-unreasoned-state-sync -- drives timeline replay interval while playing
  useEffect(() => {
    if (!playing || maxSeq === 0) return;
    const intervalMs = Math.max(250, Math.round(900 / speed));
    const timer = window.setInterval(() => {
      setAtSeq((prev) => {
        const cur = prev === null ? 1 : prev;
        if (cur >= maxSeq) {
          setPlaying(false);
          return null;
        }
        return cur + 1;
      });
    }, intervalMs);
    return () => window.clearInterval(timer);
  }, [playing, speed, maxSeq]);

  const projection = projectKodoSwarmTimeline(snapshot, atSeq, {
    hideInactive,
    expandAll,
  });

  const nodeMap = new Map(projection.mentionNodes.map((n) => [n.handle.toLowerCase(), n]));

  return (
    <div className="flex flex-col gap-3 p-4" data-kodo-swarm-tab="graph">
      {/* Timeline replay bar */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label={gt`Jump to start`}
          onClick={() => {
            setPlaying(false);
            setAtSeq(maxSeq > 0 ? 1 : 0);
          }}
          className="inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <SkipBackIcon className="size-3.5" />
        </button>
        <button
          type="button"
          aria-label={gt`Previous post`}
          onClick={() => {
            setPlaying(false);
            setAtSeq(Math.max(1, effectiveSeq - 1));
          }}
          className="inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ChevronLeftIcon className="size-3.5" />
        </button>
        <button
          type="button"
          aria-label={playing ? gt`Pause replay` : gt`Play replay`}
          onClick={() => {
            if (!playing && isAtLive && maxSeq > 0) setAtSeq(1);
            setPlaying((v) => !v);
          }}
          className="inline-flex size-6 items-center justify-center rounded bg-accent text-foreground hover:bg-accent/80"
        >
          {playing ? <PauseIcon className="size-3.5" /> : <PlayIcon className="size-3.5" />}
        </button>
        <button
          type="button"
          aria-label={gt`Next post`}
          onClick={() => {
            setPlaying(false);
            setAtSeq(effectiveSeq + 1 >= maxSeq ? null : effectiveSeq + 1);
          }}
          className="inline-flex size-6 items-center justify-center rounded text-muted-foreground hover:bg-accent hover:text-foreground"
        >
          <ChevronRightIcon className="size-3.5" />
        </button>
        <input
          type="range"
          min={maxSeq > 0 ? 1 : 0}
          max={maxSeq}
          value={effectiveSeq}
          disabled={maxSeq === 0}
          aria-label={gt`Timeline post scrubber`}
          onChange={(e) => {
            setPlaying(false);
            const next = Number(e.target.value);
            setAtSeq(next >= maxSeq ? null : next);
          }}
          className="h-1 flex-1 accent-foreground"
        />
        <button
          type="button"
          onClick={() => {
            setPlaying(false);
            setAtSeq(null);
          }}
          className={cn(
            "inline-flex items-center gap-1 text-2xs font-medium",
            isAtLive ? "text-success" : "text-muted-foreground hover:text-foreground",
          )}
        >
          <span
            className={cn("size-1.5 rounded-full", isAtLive ? "bg-success" : "bg-muted-foreground")}
          />
          <T>Live</T>
        </button>
      </div>

      {/* Controls row */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-muted-foreground">
          <T>
            <strong className="font-semibold text-foreground">
              <Var>{projection.posts.length}</Var> posts
            </strong>{" "}
            over <Var>{projection.durationLabel}</Var>
          </T>
        </span>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-border/70 bg-muted/40 p-0.5">
            <button
              type="button"
              onClick={() => setMode("hive")}
              className={cn(
                "rounded-md px-2.5 py-0.5 text-2xs font-medium transition-colors",
                mode === "hive"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <T>Hive</T>
            </button>
            <button
              type="button"
              onClick={() => setMode("mentions")}
              className={cn(
                "rounded-md px-2.5 py-0.5 text-2xs font-medium transition-colors",
                mode === "mentions"
                  ? "bg-background text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground",
              )}
            >
              <T>Mentions</T>
            </button>
          </div>

          {mode === "mentions" && (
            <>
              <label className="inline-flex cursor-pointer items-center gap-1 text-2xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={hideInactive}
                  onChange={(e) => setHideInactive(e.target.checked)}
                  className="size-3 accent-foreground"
                />
                <T>Hide inactive</T>
              </label>
              <label className="inline-flex cursor-pointer items-center gap-1 text-2xs text-muted-foreground">
                <input
                  type="checkbox"
                  checked={expandAll}
                  onChange={(e) => setExpandAll(e.target.checked)}
                  className="size-3 accent-foreground"
                />
                <T>Expand @all</T>
              </label>
            </>
          )}

          <select
            aria-label={gt`Replay speed`}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="h-6 rounded-md border border-border/70 bg-background px-1.5 text-2xs text-foreground"
          >
            <option value={0.5}>0.5×</option>
            <option value={1}>1×</option>
            <option value={2}>2×</option>
            <option value={4}>4×</option>
          </select>
        </div>
      </div>

      {/* Canvas */}
      {mode === "hive" ? (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card/40 p-3">
          <svg
            viewBox="0 0 520 350"
            className="w-full max-w-lg"
            role="img"
            aria-label={gt`Swarm Hive graph`}
          >
            {projection.hiveHexes.map((hex) => {
              const r = hex.kind === "coordinator" ? 66 : 64;
              const stroke = hexStroke(hex);
              return (
                <g
                  key={hex.id}
                  onClick={() => {
                    const target = hex.memberHandles[0];
                    if (target) props.onSelectMember(target);
                  }}
                  className="cursor-pointer"
                >
                  <polygon
                    points={hexPoints(hex.cx, hex.cy, r)}
                    fill="var(--card)"
                    fillOpacity={0.92}
                    stroke={stroke}
                    strokeWidth={hex.activePulse ? 2.5 : 1.5}
                    strokeOpacity={hex.status === "idle" ? 0.35 : 0.85}
                  />
                  <text
                    x={hex.cx}
                    y={hex.cy - 22}
                    textAnchor="middle"
                    className="fill-foreground text-2xs font-semibold"
                  >
                    {shortHexTitle(hex.title)}
                  </text>
                  <text
                    x={hex.cx}
                    y={hex.cy - 8}
                    textAnchor="middle"
                    className="fill-muted-foreground text-2xs"
                  >
                    {hex.subtitle}
                  </text>
                  {hex.emoji ? (
                    <text x={hex.cx} y={hex.cy + 21} textAnchor="middle" className="text-lg">
                      {hex.emoji}
                    </text>
                  ) : hex.kind === "coordinator" ? (
                    <text
                      x={hex.cx}
                      y={hex.cy + 21}
                      textAnchor="middle"
                      className="fill-warning font-serif text-lg font-semibold"
                    >
                      将
                    </text>
                  ) : (
                    <foreignObject x={hex.cx - 42} y={hex.cy + 1} width={84} height={24}>
                      <div className="flex size-full items-center justify-center gap-1.5">
                        {hex.memberBadges.length > 0 ? (
                          hex.memberBadges
                            .slice(0, 3)
                            .map((badge) => (
                              <SwarmProviderOrEmojiGlyph
                                key={badge.handle}
                                emoji={badge.emoji}
                                provider={badge.provider}
                                role="worker"
                                size={hex.memberBadges.length > 1 ? "sm" : "md"}
                              />
                            ))
                        ) : (
                          <SwarmBadgeIcon className="size-4 text-muted-foreground" />
                        )}
                      </div>
                    </foreignObject>
                  )}
                  {hex.kind === "thread" && (
                    <text
                      x={hex.cx}
                      y={hex.cy + 39}
                      textAnchor="middle"
                      className="fill-muted-foreground text-2xs"
                    >
                      {hex.memberHandles
                        .map((h) => `@${h}`)
                        .join(", ")
                        .slice(0, 18)}
                    </text>
                  )}
                </g>
              );
            })}
          </svg>
          <div className="flex flex-wrap items-center gap-4 text-2xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-success" /> <T>Tasks done</T>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 bg-info" /> <T>Message just sent</T>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-0.5 w-3 border-t border-dashed border-warning" /> <T>Waiting on</T>
            </span>
          </div>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-xl border border-border/60 bg-card/40 p-3">
          <svg
            viewBox="0 0 520 270"
            className="w-full max-w-lg"
            role="img"
            aria-label={gt`Swarm Mentions graph`}
          >
            <defs>
              <marker
                id="swarm-arrow"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto-start-reverse"
              >
                <path
                  d="M 0 1 L 10 5 L 0 9 z"
                  fill="currentColor"
                  className="text-muted-foreground"
                />
              </marker>
            </defs>

            {/* Directed curved edges */}
            {projection.mentionEdges.map((edge) => {
              const fromNode = nodeMap.get(edge.from);
              const toNode = nodeMap.get(edge.to);
              if (!fromNode || !toNode) return null;
              const mx = (fromNode.x + toNode.x) / 2;
              const my = (fromNode.y + toNode.y) / 2 - 18;
              return (
                <g key={`${edge.from}->${edge.to}`}>
                  <path
                    d={`M ${fromNode.x} ${fromNode.y} Q ${mx} ${my} ${toNode.x} ${toNode.y}`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth={Math.min(4, 1 + edge.count * 0.5)}
                    strokeDasharray={edge.viaAll ? "4 3" : undefined}
                    className="text-muted-foreground/70"
                    markerEnd="url(#swarm-arrow)"
                  />
                  {edge.count > 1 && (
                    <text
                      x={mx}
                      y={my - 2}
                      textAnchor="middle"
                      className="fill-muted-foreground text-2xs font-medium"
                    >
                      {edge.count}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Nodes */}
            {projection.mentionNodes.map((node) => (
              <g
                key={node.handle}
                onClick={() => props.onSelectMember(node.handle)}
                className="cursor-pointer"
              >
                <rect
                  x={node.x - 58}
                  y={node.y - 14}
                  width={116}
                  height={28}
                  rx={14}
                  fill="var(--card)"
                  stroke="currentColor"
                  strokeDasharray={node.postedWithNoMention ? "3 2" : undefined}
                  className={cn(
                    node.role === "coordinator" ? "text-warning/70" : "text-border",
                    !node.active && "opacity-50",
                  )}
                  strokeWidth={1.3}
                />
                <foreignObject x={node.x - 54} y={node.y - 12} width={108} height={24}>
                  <div className="flex size-full items-center justify-center gap-1.5 text-2xs font-medium text-foreground">
                    <SwarmProviderOrEmojiGlyph
                      emoji={node.emoji}
                      provider={node.provider}
                      role={node.role}
                      size="sm"
                    />
                    <span className="truncate">@{node.handle}</span>
                  </div>
                </foreignObject>
              </g>
            ))}
          </svg>
          <div className="flex flex-wrap items-center gap-4 text-2xs text-muted-foreground">
            <span>
              <T>→ @mention, width = count</T>
            </span>
            <span>
              <T>--&gt; via @all</T>
            </span>
            <span>
              <T>◌ posted with no mention</T>
            </span>
            {projection.allPostCount > 0 && (
              <span className="rounded bg-muted px-1.5 py-0.5 text-2xs font-medium text-foreground">
                @all {projection.allPostCount}
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
