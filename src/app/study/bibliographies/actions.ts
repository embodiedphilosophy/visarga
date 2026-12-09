"use server";
import { redirect } from "next/navigation";
import { canAccess, currentViewer } from "../../../lib/access";
import { addSource, createBibliography, DEFAULT_BIB_OPTIONS, moveEntry, noteEntry, parseBibtex, removeEntry, setBibMeta, visargaCatalogue, type Arrangement, type Kind, type Src, type Style } from "../../../lib/bibliography";

async function member() {
  const v = await currentViewer();
  if (!v || !canAccess(v, "study:tools") || !process.env.DATABASE_URL) throw new Error("Members only.");
  return v;
}
const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const num = (f: FormData, k: string) => { const n = Number(f.get(k)); if (!Number.isInteger(n) || n <= 0) throw new Error("Bad request."); return n; };
const KINDS: Kind[] = ["edition", "translation", "study"];

export async function newBibliography(form: FormData) {
  const v = await member();
  redirect(`/study/bibliographies/${await createBibliography(v.id, text(form, "title"))}`);
}

export async function addToBibliography(form: FormData) {
  const v = await member();
  const id = num(form, "id");
  const how = text(form, "how");
  if (how === "visarga") {
    const e = visargaCatalogue().find((x) => x.slug === text(form, "slug"));
    if (e) await addSource(id, v.id, e.src, { recordSource: "visarga", linked: [{ slug: e.slug }], matchedBy: "visarga" });
  } else if (how === "bibtex") {
    const { sources } = parseBibtex(text(form, "bibtex").slice(0, 60000));
    for (const s of sources.slice(0, 100)) await addSource(id, v.id, s, { recordSource: `member:${v.id}` });
  } else {
    const title = text(form, "title");
    if (title) {
      const kind = KINDS.includes(text(form, "kind") as Kind) ? (text(form, "kind") as Kind) : "study";
      const src: Src = { kind, authors: text(form, "authors").split(/\s*;\s*/).filter(Boolean), title, container: text(form, "container") || undefined, volume: text(form, "volume") || undefined, pages: text(form, "pages") || undefined, year: text(form, "year") || undefined, publisher: text(form, "publisher") || undefined, place: text(form, "place") || undefined, url: /^https?:\/\//.test(text(form, "url")) ? text(form, "url") : undefined, doi: text(form, "doi") || undefined };
      await addSource(id, v.id, src, { recordSource: `member:${v.id}` });
    }
  }
  redirect(`/study/bibliographies/${id}`);
}

export async function entryAction(form: FormData) {
  const v = await member();
  const id = num(form, "id"), entry = num(form, "entry");
  const op = text(form, "op");
  if (op === "remove") await removeEntry(id, entry, v.id);
  else if (op === "up" || op === "down") await moveEntry(id, entry, v.id, op === "up" ? -1 : 1);
  else if (op === "note") await noteEntry(id, entry, v.id, String(form.get("annotation") ?? ""));
  redirect(`/study/bibliographies/${id}`);
}

export async function saveBibliography(form: FormData) {
  const v = await member();
  const id = num(form, "id");
  const style = (["chicago", "mla", "apa"].includes(text(form, "style")) ? text(form, "style") : "chicago") as Style;
  const arrangement = (["kind", "author", "date", "own"].includes(text(form, "arrangement")) ? text(form, "arrangement") : "kind") as Arrangement;
  await setBibMeta(id, v.id, text(form, "title"), String(form.get("intro") ?? ""), style, arrangement, { ...DEFAULT_BIB_OPTIONS, showBearsOn: form.get("showBearsOn") === "on", includeUnannotated: form.get("includeUnannotated") === "on" });
  redirect(`/study/bibliographies/${id}`);
}
