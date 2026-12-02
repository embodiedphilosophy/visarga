/** Where to go after signing in: only a few places inside the site, never an address from outside. */
export function safeNext(raw: unknown): string {
  const n = typeof raw === "string" ? raw : "";
  return /^\/(join|account|study|api\/billing\/checkout\?plan=[a-z-]+)$/.test(n) ? n : "/account";
}
