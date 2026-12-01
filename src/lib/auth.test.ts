import { describe, expect, it } from "vitest";
import { isMemberEmail } from "./membership";

describe("membership check", () => {
  const now = new Date("2026-12-01");
  it("grants the allowlist, case-insensitively", () => {
    expect(isMemberEmail("Editor@Example.org", ["editor@example.org"], null, now)).toBe(true);
    expect(isMemberEmail("someone@example.org", ["editor@example.org"], null, now)).toBe(false);
  });
  it("honours a membership row and its end date", () => {
    expect(isMemberEmail("a@b.co", [], { endsAt: null }, now)).toBe(true);
    expect(isMemberEmail("a@b.co", [], { endsAt: new Date("2027-01-01") }, now)).toBe(true);
    expect(isMemberEmail("a@b.co", [], { endsAt: new Date("2026-11-01") }, now)).toBe(false);
  });
});
