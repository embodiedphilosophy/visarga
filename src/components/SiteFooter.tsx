export function SiteFooter({ licence }: { licence: string }) {
  return (
    <footer className="site-footer">
      <div className="wrap site-footer__row">
        <span>Visarga · edited with Tarka · texts free to read, always</span>
        <span>
          Set in Newsreader, IBM Plex Sans &amp; Noto Serif Devanagari · {licence}
        </span>
      </div>
    </footer>
  );
}
