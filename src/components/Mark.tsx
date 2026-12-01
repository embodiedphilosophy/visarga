/** The visarga ः: two stacked dots, gold above and rust-light below. Decorative. */
export function Mark() {
  return (
    <span aria-hidden="true" style={{ display: "inline-flex", flexDirection: "column", gap: 4 }}>
      <span style={{ width: 11, height: 11, borderRadius: "50%", background: "var(--gold)" }} />
      <span style={{ width: 11, height: 11, borderRadius: "50%", background: "var(--rust-light)" }} />
    </span>
  );
}
