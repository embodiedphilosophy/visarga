import { DOOR_LABEL, statusOf, type TextRow } from "../lib/corpus";

export function StatusTag({ t }: { t: TextRow }) {
  const s = statusOf(t);
  if (!s) return null;
  return <span className={`tag tag-${s.tone}`}>{s.label}</span>;
}

export function DoorTag({ t }: { t: TextRow }) {
  if (!t.doorLevel) return null;
  return <span className="tag tag-door">{DOOR_LABEL[t.doorLevel]}</span>;
}
