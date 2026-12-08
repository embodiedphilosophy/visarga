export function EditionsSearch({ q = "", autoFocus = false }: { q?: string; autoFocus?: boolean }) {
  return (
    <form action="/editions/search" method="get" className="ed-search" role="search">
      <input name="q" defaultValue={q} aria-label="Work title" placeholder="Spandakārikā, स्पन्दनिर्णय, spanda nirnaya…" autoFocus={autoFocus} />
      <button type="submit">Search</button>
    </form>
  );
}
