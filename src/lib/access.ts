/**
 * Gating in one place. The text is always open; members pay for the study layer. Every members-only
 * item has an open preview, and the server decides which version to send: the full content is never
 * put in the page for someone who may not read it.
 */
export type Feature =
  | "study:word-by-word"
  | "study:rendering-reasons"
  | "study:editorial-reading"
  | "study:lexicon"
  | "study:compare"
  | "study:search"
  | "study:notes"
  | "study:export"
  | "notebook";

export interface Viewer {
  id: string;
  isMember: boolean;
}

/** No accounts exist yet, so every visitor is anonymous. */
export async function currentViewer(): Promise<Viewer | null> {
  return null;
}

export function canAccess(viewer: Viewer | null, feature: Feature): boolean {
  void feature;
  return !!viewer?.isMember;
}

/** A short open excerpt: whole sentences up to about `max` characters, ending in "[…]". */
export function preview(text: string, max = 260): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  const lastStop = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf(": "), cut.lastIndexOf("; "));
  const body = lastStop > max * 0.5 ? cut.slice(0, lastStop + 1) : cut.slice(0, cut.lastIndexOf(" "));
  return `${body.trim()} […]`;
}
