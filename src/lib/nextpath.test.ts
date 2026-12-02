import { describe, expect, it } from "vitest";
import { safeNext } from "./nextpath";

describe("where to go after signing in", () => {
  it("allows the join page, the account and a checkout for a plan", () => {
    expect(safeNext("/join")).toBe("/join");
    expect(safeNext("/api/billing/checkout?plan=member-year")).toBe("/api/billing/checkout?plan=member-year");
  });
  it("never leaves the site", () => {
    for (const bad of ["https://evil.example/", "//evil.example", "/api/other", "/join?x=1", "/api/billing/checkout?plan=a&b=c", undefined, 3]) expect(safeNext(bad)).toBe("/account");
  });
});
