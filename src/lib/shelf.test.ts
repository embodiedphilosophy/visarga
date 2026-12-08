import { describe, expect, it } from "vitest";
import { ADDED, PUBLISHED, countAll } from "./corpus";
import { liveItems, todoGroups } from "./shelf";

describe("the shelf by progress", () => {
  it("dates every live text exactly once", () => {
    expect(ADDED.map((a) => a.slug).sort()).toEqual(Object.keys(PUBLISHED).sort());
  });
  it("lists completed texts, and what is still to do is everything else", async () => {
    const live = await liveItems();
    const todo = (await todoGroups()).flatMap((g) => g.texts);
    expect(live.length).toBe(Object.keys(PUBLISHED).length);
    expect(live.length + todo.length).toBe(countAll());
    expect(todo.some((t) => PUBLISHED[t.slug])).toBe(false);
  });
  it("puts what is being translated first, then what is next", async () => {
    const labels = (await todoGroups()).map((g) => g.label);
    const order = ["In translation", "Next", "Wave 1", "Wave 2", "Wave 3", "Planned", "Later", "Not yet scheduled"];
    expect(labels).toEqual(order.filter((l) => labels.includes(l)));
  });
});
