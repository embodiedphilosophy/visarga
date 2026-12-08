import { describe, expect, it } from "vitest";
import { handle } from "./mcp";

const call = (name: string, args: Record<string, unknown>) =>
  (handle({ id: 1, method: "tools/call", params: { name, arguments: args } }) as { result: { content: { text: string }[]; isError: boolean } }).result;

describe("MCP server", () => {
  it("initializes and lists four tools", () => {
    const i = handle({ id: 1, method: "initialize" }) as { result: { serverInfo: { name: string } } };
    expect(i.result.serverInfo.name).toBe("visarga");
    expect((handle({ id: 2, method: "tools/list" }) as { result: { tools: unknown[] } }).result.tools).toHaveLength(4);
    expect(handle({ method: "notifications/initialized" })).toBeNull();
  });
  it("reads segments of both live texts and rejects unknown ones", () => {
    expect(call("get_segment", { slug: "pratyabhijnahrdaya", segment: "1", format: "markdown" }).content[0].text).toContain("Sūtra 1");
    expect(call("get_segment", { slug: "abhinavabharati", segment: "1" }).content[0].text).toContain("citation");
    expect(call("get_segment", { slug: "abhinavabharati", segment: "99" }).isError).toBe(true);
    expect(call("nope", {}).isError).toBe(true);
  });
  it("searches and never leaks names or members' material", () => {
    expect(call("search", { query: "consciousness" }).content[0].text).toContain("pratyabhijnahrdaya");
    const all = call("list_texts", {}).content[0].text + call("get_segment", { slug: "pratyabhijnahrdaya", segment: "1" }).content[0].text;
    expect(all).not.toMatch(/\bTarka\b|\bJacob\b|\bKyle\b|Embodied Philosophy|citiḥ ← √cit/);
  });
});
