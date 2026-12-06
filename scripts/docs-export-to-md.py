#!/usr/bin/env python3
"""Turn the Claude Docs connector's XML view of a document into Markdown.

Usage: python3 -I scripts/docs-export-to-md.py OUT.md PAGE1.txt [PAGE2.txt ...]

Each PAGE is a saved result of the connector's `read` with {"kind": "view"} (and its continuations, in order).
Emphasis becomes *…* and **…**; headings, bullets, quotes, tables and code blocks are kept; the byline date and
mention are dropped. Blocks are joined by id, so overlapping pages do not repeat.
"""
import json, sys
import xml.etree.ElementTree as ET

def load(path):
    raw = open(path, encoding="utf8").read()
    try:
        arr = json.loads(raw)
        text = next(a["text"] for a in arr if a["text"].lstrip().startswith("{"))
    except Exception:
        text = raw
    return ET.fromstring(json.loads(text.split("\n")[0])["data"]["xml"])

def inline(e):
    """Text of a paragraph as Markdown. Adjacent runs of the same style are merged first, so two italic
    text nodes in a row come out as one italic stretch rather than "*a**b*"."""
    pieces = []  # [style, text]
    def add(style, text):
        if not text:
            return
        if pieces and pieces[-1][0] == style:
            pieces[-1][1] += text
        else:
            pieces.append([style, text])
    for c in e:
        if c.tag == "hardBreak" or (c.tag in ("italic", "bold") and c.find("hardBreak") is not None and not "".join(c.itertext()).strip()):
            add("", "\n")
        elif c.tag == "text":
            add("", c.text or "")
            for m in c:
                add("i" if m.tag == "italic" else "b" if m.tag == "bold" else "", "".join(m.itertext()))
                add("", m.tail or "")
    return "".join(f"*{t}*" if st == "i" else f"**{t}**" if st == "b" else t for st, t in pieces)

def para(e):
    h = e.get("heading")
    t = inline(e).strip()
    if not t:
        return None
    return ("#" * int(h) + " " + t) if h else t

def main(out, pages):
    elems, seen = [], set()
    for p in pages:
        for e in load(p):
            if e.tag == "gap":
                continue
            if e.get("id") in seen:
                # a quote cut by a page break comes again with its remaining paragraphs
                if e.tag == "blockquote":
                    prior = next(x for x in elems if x.get("id") == e.get("id"))
                    have = {c.get("id") for c in prior}
                    for c in e:
                        if c.tag != "gap" and c.get("id") not in have:
                            prior.append(c)
                continue
            seen.add(e.get("id")); elems.append(e)
    lines = []
    for e in elems:
        if e.tag == "paragraph":
            p = para(e)
            if p and p != "·": lines.append(p)
        elif e.tag == "list":
            ordered = e.get("kind") == "ordered"
            num = int(e.get("start") or 1)
            for li in e:
                for p in li:
                    t = para(p)
                    if t:
                        lines.append(f"{num}. {t}" if ordered else "- " + t)
                        num += 1
        elif e.tag == "blockquote":
            for p in e:
                t = para(p)
                if t: lines.append("> " + t)
        elif e.tag == "table":
            rows = [[" ".join(filter(None, [para(p) for p in c])).replace("|", "/") for c in r] for r in e]
            if rows:
                lines.append("| " + " | ".join(rows[0]) + " |")
                lines.append("|" + "|".join(["---"] * len(rows[0])) + "|")
                lines += ["| " + " | ".join(r) + " |" for r in rows[1:]]
        elif e.tag == "codeBlock":
            body = "".join(e.itertext())
            lines.append("```" + (e.get("language") or "") + "\n" + body.rstrip("\n") + "\n```")
        else:
            print("unhandled element:", e.tag, file=sys.stderr)
    open(out, "w", encoding="utf8").write("\n\n".join(lines) + "\n")
    print(len(lines), "blocks written to", out)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2:])
