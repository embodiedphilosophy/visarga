import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PUBLISHED, READER, allTexts, collections, textBySlug } from "../../../lib/corpus";
import { Cover } from "../../../components/Cover";
import { StatusTag, DoorTag } from "../../../components/Tags";
import { getPublished } from "../../../lib/drafts";
import { stdKeys } from "../../../components/reader/standard";

export const dynamicParams = false;
/** Texts published from an upload appear within a minute, with no new build. */
export const revalidate = 60;
export const generateStaticParams = () => allTexts().map((t) => ({ text: t.slug }));

export async function generateMetadata({ params }: { params: Promise<{ text: string }> }): Promise<Metadata> {
  const t = textBySlug((await params).text);
  return { title: t ? (t.englishTitle ?? t.titleIast) : "Text" };
}

export default async function TextPage({ params }: { params: Promise<{ text: string }> }) {
  const t = textBySlug((await params).text);
  if (!t) notFound();
  const c = collections().find((x) => x.number === t.collectionNumber)!;
  const fromDb = PUBLISHED[t.slug] ? null : await getPublished(t.slug);
  const version = PUBLISHED[t.slug] ?? fromDb?.version;
  const dbKeys = fromDb ? stdKeys(fromDb.std) : [];
  const root = t.commentaryOn ? textBySlug(t.commentaryOn) : null;

  return (
    <>
      <nav className="crumbs wrap" aria-label="Breadcrumb">
        <Link href="/shelf">Texts</Link> / <Link href={`/shelf/${c.slug}`}>{c.short}</Link> / <span>{t.englishTitle ?? t.titleIast}</span>
      </nav>
      <section className="wrap text-head">
        <div className="text-head__cover">
          <Cover t={t} c={c} />
        </div>
        <div className="text-head__body">
          <p className="eye">
            {t.author}
            {t.dateText ? ` · ${t.dateText}` : ""}
            {t.place ? ` · ${t.place}` : ""}
          </p>
          <p className="text-head__deva" lang="sa">{t.devanagariTitle}</p>
          <h1 className="text-head__title">{t.englishTitle ?? t.titleIast}</h1>
          {t.englishTitle && <p className="text-head__iast">{t.titleIast}</p>}
          <p className="lead">{t.description}</p>
          <p className="tags">
            {fromDb ? <span className="tag tag-open">Live · {fromDb.version}</span> : <StatusTag t={t} />}
            <DoorTag t={t} />
          </p>
          {t.approxUnits && <p className="meta">{t.approxUnits}</p>}
          {root && (
            <p className="meta">
              A commentary on <Link href={`/t/${root.slug}`}>{root.englishTitle ?? root.titleIast}</Link>
            </p>
          )}
          {version ? (
            <p className="hero__actions">
              {fromDb ? (
                <>
                  <Link href={`/t/${t.slug}/${fromDb.std.units[0]?.n ?? dbKeys[0]}`} className="btn btn-indigo">Start reading · {fromDb.unit.toLowerCase()} {fromDb.std.units[0]?.n}</Link>
                  {dbKeys.find((k) => k.startsWith("front/")) && <Link href={`/t/${t.slug}/${dbKeys.find((k) => k.startsWith("front/"))}`} className="btn btn-outline">Front matter</Link>}
                </>
              ) : (
                <>
                  <Link href={`/t/${t.slug}/${READER[t.slug].first}`} className="btn btn-indigo">{READER[t.slug].label}</Link>
                  {READER[t.slug].front && <Link href={`/t/${t.slug}/${READER[t.slug].front!.slug}`} className="btn btn-outline">{READER[t.slug].front!.label}</Link>}
                </>
              )}
            </p>
          ) : (
            <p className="notice">This text is planned. It has a page so you can see where it sits, but its translation has not begun.</p>
          )}
          {version ? (
            <p className="meta">
              {fromDb
                ? "Sanskrit credited in the front matter · Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "vakyapadiya"
                ? "All three kāṇḍas: I (Brahmakāṇḍa), II (Vākyakāṇḍa) and III (Padakāṇḍa) · Sanskrit: Abhyankar and Limaye (Poona, 1965), typed by the editors from the scan; rights not yet confirmed · Translation and notes: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "kiranatantra"
                ? "Chapters 1–6 of the scripture, each verse with Bhaṭṭa Rāmakaṇṭha’s Vṛtti on it, in Devanāgarī, IAST and English · Sanskrit: Goodall’s edition (IFP/EFEO, 1998), transcribed by the editors from the scan; rights not yet confirmed · Translation and notes: the Visarga editors, CC BY-SA 4.0 · a working translation"
                : t.slug === "paratrisikavivarana"
                ? "Abhinavagupta’s commentary on the Parātriṃśikā: the five maṅgala verses and the first 86 sections, with the verses of PT 1–9a · Sanskrit: Muktabodha e-text of KSTS 18 (1918), not yet collated with the scan; rights not yet confirmed · Translation and notes: the Visarga editors, CC BY-SA 4.0 · a working translation, still unfinished"
                : t.slug === "yogasutra"
                ? "All 195 sūtras with Vyāsa’s Bhāṣya and Vācaspati Miśra’s Tattvavaiśāradī, in Devanāgarī, IAST and English · Sanskrit: Bālarāmodāsīna’s edition (Chowkhamba, 1911), transcribed by the editors from the scan; status not yet confirmed · Translation and notes: the Visarga editors, CC BY-SA 4.0 · a draft first translation awaiting philological revision"
                : t.slug === "gaudapadakarika"
                ? "The Māṇḍūkya Upaniṣad (12 sections) and all 215 kārikās · Sanskrit: Karmarkar, Gauḍapāda-Kārikā (Poona: BORI, 1953), read by the editors from the scan; rights not yet confirmed · Translation and notes: the Visarga editors, CC BY-SA 4.0 · a working translation, open to correction by specialists"
                : t.slug === "malinivijayavarttika"
                ? "Kāṇḍa I (1.1–1.1135) and Kāṇḍa II (2.1–2.335) · Sanskrit: KSTS 32 (1921), from the Muktabodha e-text M00158 and Sagar’s edition (1985); rights not yet confirmed · Translation and notes: the Visarga editors, CC BY-SA 4.0 · a first-pass draft with an open apparatus"
                : t.slug === "nyayasutra"
                ? "Sanskrit: Gautamīyanyāyadarśana with Bhāṣya of Vātsyāyana, ed. Anantalal Thakur (ICPR, New Delhi, 1997), read by the editors from the printed pages · Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "nyayabindu"
                ? "Sanskrit: Kashi Sanskrit Series 22 (Banaras, 1954), transcribed by the editors from the printed pages · Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "ajadapramatrsiddhi" || t.slug === "isvarasiddhi" || t.slug === "sambandhasiddhi"
                ? "Sanskrit: KSTS 34 (1921), checked against the print, with the Muktabodha e-texts as a working base (CC BY-NC 4.0, not cleared for commercial use) · Translation and notes: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "vatulanatha-sutras"
                ? "Sanskrit: KSTS 39 (1923) from the Muktabodha e-text M00099, CC BY-NC 4.0, corrected against the print · Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "spandasamdoha"
                ? "Sanskrit: Muktabodha e-text M00084 after KSTS vol. 16 (1917), CC BY-NC 4.0, collated against the print · Translation and notes: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "pratyabhijnahrdaya"
                ? "Sanskrit: Muktabodha e-text M00350 after KSTS vol. 3 (1911), CC BY-NC 4.0 · Translation and commentary: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "spandanirnaya"
                ? "Sanskrit: KSTS 42 (1925), from the Muktabodha e-text M00163 (CC BY-NC 4.0, not cleared for commercial use), checked by the editors against the print · Translation and notes: the Visarga editors, CC BY-SA 4.0"
                : t.slug === "maharthamanjari"
                ? "Sanskrit: TSS 66 (1919) from the Muktabodha e-text M00035, CC BY-NC 4.0; Prakrit: KSTS 11 (1918) · Translation, commentary and notes: the Visarga editors, CC BY-SA 4.0"
                : "Sanskrit as printed in the Madhusūdanī–Bālakrīḍā edition · Translation, notes and introduction: the Visarga editors, CC BY-SA 4.0"}
              {" · "}<Link href="/method">Our method</Link>
            </p>
          ) : (
            <p className="meta">{t.sourceEdition ? `Source edition: ${t.sourceEdition}` : "Source edition: to be confirmed."}</p>
          )}
        </div>
      </section>
    </>
  );
}
