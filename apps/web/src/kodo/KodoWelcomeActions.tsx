import {
  ArrowLeftIcon,
  ArrowRightIcon,
  FolderDownIcon,
  InfoIcon,
  LogInIcon,
  PowerIcon,
  PowerOffIcon,
  RefreshCwIcon,
  SearchIcon,
  Settings2Icon,
  type LucideIcon,
} from "lucide-react";
import type { ReactNode } from "react";

import { Spinner } from "../components/ui/spinner";
import { T } from "gt-react";

/** A welcome-page start button's contents: a spinner while busy, else the label and an arrow. */
export function KodoStartLabel({
  busy,
  importing,
  children,
}: {
  readonly busy: boolean;
  // Importing projects on the way in: a folder leads the label.
  readonly importing: boolean;
  readonly children: ReactNode;
}) {
  if (busy) {
    return (
      <>
        <Spinner />
        {children}
      </>
    );
  }
  return (
    <>
      {importing ? <FolderDownIcon /> : null}
      {children}
      <ArrowRightIcon />
    </>
  );
}

export function KodoBackLabel({ children }: { readonly children: ReactNode }) {
  return (
    <>
      <ArrowLeftIcon />
      {children}
    </>
  );
}

export function KodoBrowseLabel() {
  return (
    <>
      <SearchIcon />
      <T>Browse</T>
    </>
  );
}

const ACTION_ICONS: Readonly<Record<string, LucideIcon>> = {
  "Turn on": PowerIcon,
  "Turn off": PowerOffIcon,
  "Set up": Settings2Icon,
  "Sign in": LogInIcon,
  Update: RefreshCwIcon,
  Details: InfoIcon,
};

/** An agent action's label with its symbol, read faster than the word. */
export function KodoActionLabel({ label }: { readonly label: string }) {
  const Icon = ACTION_ICONS[label];
  return (
    <>
      {Icon ? <Icon /> : null}
      {label}
    </>
  );
}
