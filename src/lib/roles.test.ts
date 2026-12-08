import { describe, expect, it } from "vitest";
import { deskRole } from "./roles";

describe("Desk roles", () => {
  it("makes every editor an admin while no admin list is set", () => {
    expect(deskRole("a@x.org", ["a@x.org"], [])).toBe("admin");
  });
  it("separates editors from admins once an admin list is set", () => {
    expect(deskRole("a@x.org", ["a@x.org", "b@x.org"], ["a@x.org"])).toBe("admin");
    expect(deskRole("B@x.org", ["a@x.org", "b@x.org"], ["a@x.org"])).toBe("editor");
  });
  it("gives nothing to anyone else, and admins need not be on the editors list", () => {
    expect(deskRole("c@x.org", ["a@x.org"], ["a@x.org"])).toBeNull();
    expect(deskRole("a@x.org", [], ["a@x.org"])).toBe("admin");
  });
});
