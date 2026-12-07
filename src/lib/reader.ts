import { LIVE_SLUGS, canonicalKey } from "./keys";
import { getPage, metaOf } from "../components/reader/models";
import { stdMeta, stdPage } from "../components/reader/standard";
import { getPublished } from "./drafts";
import { plain } from "../import/manuscript";
import { preview } from "./access";
import type { Meta, PageModel, Study } from "../components/reader/types";
import type { StudyData } from "../components/reader/StudyPanels";

/** A readable text: its meta, and its page model for any key. Built texts come from files, uploads from the database. */
export interface ReaderText {
  meta: Meta;
  page: (key: string) => PageModel | null;
  /** The standard key for a key used before the standard layout. */
  canonical: (key: string) => string;
}

export async function readerText(slug: string): Promise<ReaderText | null> {
  if (LIVE_SLUGS.includes(slug)) {
    const meta = metaOf(slug);
    if (!meta) return null;
    return { meta, page: (k) => getPage(slug, k), canonical: (k) => canonicalKey(slug, k) ?? k };
  }
  const pub = await getPublished(slug);
  if (!pub) return null;
  const meta = stdMeta(slug, pub.std, pub.version);
  return { meta, page: (k) => stdPage(slug, pub.std, meta, k), canonical: (k) => k };
}

/** A unit's study as data: in full for a member, or the open previews that go into the built page. */
export function studyData(s: Study, full: boolean): StudyData | null {
  if (!s.any) return null;
  const cut = (ps: typeof s.reading) => (ps?.length ? (full ? ps : [[{ t: preview(plain(ps[0]), 230) }]]) : null);
  const w = s.wordByWord;
  return {
    wordByWord: w ? { rows: full ? w.rows : w.rows.slice(0, 2), compound: full ? w.compound : undefined } : null,
    reading: cut(s.reading),
    unfolding: cut(s.unfolding),
    contemplation: cut(s.contemplation),
  };
}
