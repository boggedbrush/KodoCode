import type { KodoReviewResult } from "@t3tools/contracts";

import ChatMarkdown from "../components/ChatMarkdown";
import { KodoInlineFindings } from "./KodoInlineBlocks";

export interface KodoWelcomeChatMessage {
  readonly id: string;
  readonly role: "user" | "assistant";
  readonly text: string;
  readonly streaming?: boolean;
  readonly review?: KodoReviewResult;
}

export interface KodoWelcomeAppTimelineProps {
  readonly messages: ReadonlyArray<KodoWelcomeChatMessage>;
}

export function KodoWelcomeAppTimeline(props: KodoWelcomeAppTimelineProps) {
  return (
    <div className="flex flex-col gap-3">
      {props.messages.map((msg) =>
        msg.role === "user" ? (
          <div key={msg.id} className="flex flex-col items-end">
            <div className="min-w-0 max-w-4/5 rounded-2xl bg-message px-4 py-2.5 text-sm text-message-foreground">
              {msg.text}
            </div>
          </div>
        ) : (
          <div key={msg.id} className="min-w-0">
            <ChatMarkdown text={msg.text} isStreaming={Boolean(msg.streaming)} cwd={undefined} />
            {msg.review ? <KodoInlineFindings review={msg.review} /> : null}
          </div>
        ),
      )}
    </div>
  );
}
