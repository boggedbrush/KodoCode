import { APP_BASE_NAME } from "../branding";

// Welcome-page group titles in Kodo's voice; upstream's titles are the keys.
const TITLES: Readonly<Record<string, string>> = {
  Agents: "Let’s talk agents",
};

// One line under each group title. Hidden outside the Kodo theme (kodo-welcome.css), whose
// upstream layout puts the title in a narrow label column.
const NOTES: Readonly<Record<string, string>> = {
  Agents: `Who are we planning to work with? ${APP_BASE_NAME} runs the agents you already use.`,
  Phone: "Check on your threads when you are away from your desk.",
};

export function kodoWelcomeSectionTitle(title: string): string {
  return TITLES[title] ?? title;
}

export function KodoWelcomeSectionNote({ title }: { readonly title: string }) {
  const note = NOTES[title];
  return note === undefined ? null : (
    <p data-kodo-section-note className="text-sm text-muted-foreground">
      {note}
    </p>
  );
}
