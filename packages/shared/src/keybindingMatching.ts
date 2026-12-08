import type { KeybindingShortcut } from "@t3tools/contracts";

// Matching only: the desktop preview guest bundles this file without the rest of the
// keybindings module, so it stays free of parsing, defaults, and contracts runtime code.

export interface ShortcutEventLike {
  getModifierState?: (key: "AltGraph") => boolean;
  type?: string;
  code?: string;
  key: string;
  repeat?: boolean;
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

export interface ShortcutModifierStateLike {
  metaKey: boolean;
  ctrlKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

export const EVENT_CODE_SHORTCUT_KEYS: Readonly<Record<string, string>> = {
  Backquote: "`",
  Backslash: "\\",
  BracketLeft: "[",
  BracketRight: "]",
  Comma: ",",
  Digit0: "0",
  Digit1: "1",
  Digit2: "2",
  Digit3: "3",
  Digit4: "4",
  Digit5: "5",
  Digit6: "6",
  Digit7: "7",
  Digit8: "8",
  Digit9: "9",
  Equal: "=",
  Minus: "-",
  Period: ".",
  Quote: "'",
  Semicolon: ";",
  Slash: "/",
};

// macOS US layout Option+letter glyphs (Option+P types "π"). Dead keys (E, I, N, U) are absent.
const US_MAC_OPTION_GLYPH_LETTERS: ReadonlyMap<string, string> = new Map([
  ["å", "a"],
  ["∫", "b"],
  ["ç", "c"],
  ["∂", "d"],
  ["ƒ", "f"],
  ["©", "g"],
  ["˙", "h"],
  ["∆", "j"],
  ["˚", "k"],
  ["¬", "l"],
  ["µ", "m"],
  ["ø", "o"],
  ["π", "p"],
  ["œ", "q"],
  ["®", "r"],
  ["ß", "s"],
  ["†", "t"],
  ["√", "v"],
  ["∑", "w"],
  ["≈", "x"],
  ["¥", "y"],
  ["Ω", "z"],
]);

export function isMacPlatform(platform: string): boolean {
  return /mac|iphone|ipad|ipod/i.test(platform);
}

export function normalizeEventKey(key: string): string {
  const normalized = key.toLowerCase();
  if (normalized === "esc") return "escape";
  return normalized;
}

export type ShortcutKeyboardLayoutMap = Pick<ReadonlyMap<string, string>, "get">;

export function shortcutKeyFromEvent(
  event: Pick<ShortcutEventLike, "key" | "code" | "shiftKey" | "altKey">,
  keyboardLayoutMap?: ShortcutKeyboardLayoutMap,
): string {
  const layoutKey = normalizeEventKey(event.key);
  if (/^[a-z]$/.test(layoutKey)) return layoutKey;
  const mappedKey = event.code ? keyboardLayoutMap?.get(event.code)?.toLowerCase() : undefined;
  if (mappedKey && /^[a-z]$/.test(mappedKey)) return mappedKey;
  // Only the US layout's glyph at its own key: other layouts and AltGr keep their character.
  const usOptionLetter = event.altKey ? US_MAC_OPTION_GLYPH_LETTERS.get(event.key) : undefined;
  if (usOptionLetter && event.code === `Key${usOptionLetter.toUpperCase()}`) return usOptionLetter;
  // An unshifted "+" is a dedicated zoom key (German, Spanish, Nordic); Czech types it on Digit1.
  const isZoomPlus = layoutKey === "+" && !event.shiftKey && !event.altKey;
  if (isZoomPlus && !event.code?.startsWith("Digit")) return layoutKey;
  const physicalKey = event.code ? EVENT_CODE_SHORTCUT_KEYS[event.code] : undefined;
  return physicalKey ?? layoutKey;
}

const SYMBOL_EVENT_CODES: ReadonlyMap<string, string> = new Map(
  Object.entries(EVENT_CODE_SHORTCUT_KEYS).map(([code, key]) => [key, code]),
);

// A custom layout can type a symbol on a letter key while the symbol's own key still types it
// ("." on KeyH and on Period). The letter key then resolves as its letter so the two stay apart.
// Dvorak's "," on KeyW has no second key, so it keeps the symbol.
export function duplicateSymbolLetterKey(
  event: Pick<ShortcutEventLike, "key" | "code">,
  keyboardLayoutMap: ShortcutKeyboardLayoutMap | undefined,
): string | undefined {
  const symbol = normalizeEventKey(event.key);
  const symbolCode = SYMBOL_EVENT_CODES.get(symbol);
  if (!symbolCode || keyboardLayoutMap?.get(symbolCode)?.toLowerCase() !== symbol) {
    return undefined;
  }
  return event.code?.match(/^Key([A-Z])$/)?.[1]?.toLowerCase();
}

export function resolveEventKeys(
  event: ShortcutEventLike,
  keyboardLayoutMap?: ShortcutKeyboardLayoutMap,
  allowDottedIFallback = false,
): Set<string> {
  const layoutKey = normalizeEventKey(event.key);
  const keys = new Set([layoutKey]);
  if (allowDottedIFallback && layoutKey === "i\u0307") keys.add("i");
  const letterCode = event.code?.match(/^Key([A-Z])$/)?.[1];
  const shortcutKey = shortcutKeyFromEvent(event, keyboardLayoutMap);
  if (letterCode && !/^[a-z]$/.test(shortcutKey)) {
    keys.add(letterCode.toLowerCase());
  }
  // KODO: typed-punctuation-match - an unshifted punctuation key that types its own ASCII character is that character
  const typedPunctuationOwnsKey = typedCharacterOwnsPunctuationKey(event, layoutKey);
  if (!typedPunctuationOwnsKey || /^[a-z]$/.test(shortcutKey)) keys.add(shortcutKey);
  // Layout letters supplement, rather than replace, physical punctuation shortcuts.
  if (!typedPunctuationOwnsKey) keys.add(shortcutKeyFromEvent(event));
  return keys;
}

// QWERTZ, Nordic and Spanish layouts type `-` on the physical slash key, so Ctrl+- must not match Ctrl+/.
// Shifted chords and the digit row keep the physical key (US Shift+[ types `{`, AZERTY Ctrl+4 types `'`),
// and so do keys that type anything outside printable ASCII (Cyrillic, Arabic, Greek letters).
function typedCharacterOwnsPunctuationKey(
  event: Pick<ShortcutEventLike, "code" | "shiftKey">,
  layoutKey: string,
): boolean {
  if (event.shiftKey || !event.code) return false;
  const physicalKey = EVENT_CODE_SHORTCUT_KEYS[event.code];
  if (physicalKey === undefined || /^Digit/.test(event.code)) return false;
  // Typed letters supplement the physical key instead (upstream's layout-letter rule).
  if (/^[a-z]$/.test(layoutKey)) return false;
  return layoutKey !== physicalKey && /^[\x21-\x7e]$/.test(layoutKey);
}

export function matchesKeybindingShortcutModifiers(
  event: ShortcutModifierStateLike,
  shortcut: KeybindingShortcut,
  platform: string,
): boolean {
  const useMetaForMod = isMacPlatform(platform);
  const expectedMeta = shortcut.metaKey || (shortcut.modKey && useMetaForMod);
  const expectedCtrl = shortcut.ctrlKey || (shortcut.modKey && !useMetaForMod);
  return (
    event.metaKey === expectedMeta &&
    event.ctrlKey === expectedCtrl &&
    event.shiftKey === shortcut.shiftKey &&
    event.altKey === shortcut.altKey
  );
}

export function matchesKeybindingShortcut(
  event: ShortcutEventLike,
  shortcut: KeybindingShortcut,
  platform: string,
  keyboardLayoutMap?: ShortcutKeyboardLayoutMap,
  allowDottedIFallback = true,
): boolean {
  if (
    !isMacPlatform(platform) &&
    event.getModifierState?.("AltGraph") &&
    !/^[a-z0-9]$/i.test(event.key)
  )
    return false;
  if (!matchesKeybindingShortcutModifiers(event, shortcut, platform)) return false;
  const letterKey = duplicateSymbolLetterKey(event, keyboardLayoutMap);
  if (letterKey) return shortcut.key === letterKey;
  return resolveEventKeys(
    event,
    isMacPlatform(platform) && event.altKey ? keyboardLayoutMap : undefined,
    allowDottedIFallback,
  ).has(shortcut.key);
}
