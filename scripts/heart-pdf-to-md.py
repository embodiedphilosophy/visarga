#!/usr/bin/env python3
"""Read the typeset Second Edition of The Heart of Recognition (a PDF with a text layer) into a tagged Markdown
file, one paragraph per line, so that the importer (src/import/heart2.ts) can be tested without PDF tools.

Usage: python3 -I scripts/heart-pdf-to-md.py BOOK.pdf OUT.md

Needs `pdftohtml` (poppler). The book's fonts say what each line is: the Sanskrit of a passage is 13 pt in
#3a332b italics, the English 14 pt, a quoted verse 13 pt in #8a4b2a, a box is indented, and a heading is
letter-spaced capitals. Each output line is "TAG: text" with *emphasis* kept, or "@@ LABEL" for a heading.
"""
import html, re, subprocess, sys, tempfile, os, collections

SA, EN, VS, VT, VA, PT, RV, NT, GL, SUB, DISP = "SA", "EN", "VS", "VT", "VA", "PT", "RV", "NT", "GL", "SUB", "DISP"

# The book's six tables, keyed by page. Read from the page (pdftotext -layout) and typed here, because the
# cells wrap inside columns that the line reader cannot rebuild.
TABLES = {
    31: ("KNOWER (PRAMĀTṚ) | LEVEL | ITS OBJECT (PRAMEYA)", [
        "Śiva | beyond the tattvas | light alone",
        "Mantra-maheśvaras | Sadāśiva | “this” faint, covered by “I”",
        "Mantreśvaras | Īśvara | “this” and “I” equally clear, one reference",
        "Mantras | Śuddha-vidyā (Ananta) | difference as essence",
        "Vijñānākalas | just above māyā | non-different from them; no agency",
        "Pralayākalas | māyā (the void) | almost dissolved",
        "Sakalas | from māyā down to earth | divided and limited"]),
    51: ("NUMBER | WHAT IT NAMES | AS BONDAGE | AS LIBERATION", [
        "1 | the one self | — | Śiva alone",
        "2 | light and contraction | contraction taken as real | contraction seen as light",
        "3 | the three impurities | āṇava, māyīya, kārma | (removed by recognition)",
        "4 | void, breath, subtle body, body | identification with them | seen as forms of the one",
        "7×5 | thirty-five tattvas | levels of limitation | one’s own body",
        "7 | seven knowers | stuck at one level | all seven as oneself",
        "5 | five powers / five sheaths | kalā, vidyā, rāga, kāla, niyati | cit, ānanda, icchā, jñāna, kriyā"]),
    65: ("POWER OF THE LORD | CONTRACTED AS", [
        "will (icchā) | āṇava-mala: “I am incomplete”",
        "knowledge (jñāna) | māyīya-mala: objects as separate",
        "action (kriyā) | kārma-mala: good and bad deeds",
        "all-agency | kalā: limited agency",
        "omniscience | vidyā: limited knowledge",
        "fullness | rāga: desire, attachment",
        "eternity | kāla: time",
        "pervasiveness | niyati: restriction in space and causation"]),
    69: ("ACT | SANSKRIT | IN THE PERCEPTION OF “BLUE”", [
        "emission | sṛṣṭi | appearing in this place and time",
        "withdrawal | saṃhāra | [not] appearing in other places and times",
        "maintenance | sthiti | appearing as blue",
        "concealment | vilaya (tirodhāna) | appearing as different from awareness",
        "grace | anugraha | shining as one with the light"]),
    82: ("GODDESS (DEVĪ) | MOVES IN | BOUND CONDITION (PAŚU) | FREE CONDITION (PATI)", [
        "Khecarī | the knower (the “sky” of awareness) | limited agency etc. (kalā and the sheaths) | all-agency, moving in the sky of awareness",
        "Gocarī | the inner organ (mind, ego, intellect) | determining difference, conceptual thought | determining non-difference",
        "Dikcarī | the outer organs (the senses) | perceiving difference | perceiving non-difference",
        "Bhūcarī | objects | things cut off on every side | things as one’s own limbs"]),
    75: ("SŪTRA 11 | ACT | WHAT HAPPENS", [
        "ābhāsana, manifesting | creation | an object appears through the senses",
        "rakti, relishing | maintenance | one delights in it, steadily",
        "vimarśana, reflection (= camatkāra) | withdrawal | the flash of wonder takes it back into awareness",
        "bījāvasthāpana, planting the seed | concealment | a residue of doubt is stored as a seed of saṃsāra",
        "vilāpana, dissolving | grace | the residue is burned in the fire of awareness"]),
    83: ("BREATH-POWERS | STATES | EFFECT", [
        "prāṇa, apāna, samāna | waking, dream, deep sleep (with the phases of body, breath, subtle body) | bewilderment: saṃsāra",
        "udāna, rising in the central channel | the Fourth (turya) | liberation while living",
        "vyāna, pervading the universe | beyond the Fourth (turyātīta) | liberation while living"]),
}
TABLE_START = {75: "SŪTRA11", 31: "KNOWER", 51: "NUM", 65: "POWEROFTHELORD", 69: "ACT", 82: "GOD", 83: "BREATH-POWERS"}
KNOWN_LABELS = ("INPLAINERTERMS", "REVISIONNOTE", "NOTES", "UNFOLDING", "FORCONTEMPLATION")

def load(pdf):
    d = tempfile.mkdtemp()
    subprocess.run(["pdftohtml", "-xml", "-i", "-noframes", "-nodrm", pdf, os.path.join(d, "b")], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x = open(os.path.join(d, "b.xml"), encoding="utf8").read()
    pages = re.split(r"(?=<page number=)", x)[1:]
    fonts = {}
    for p in pages:
        for m in re.finditer(r'<fontspec id="(\d+)" size="(\d+)" family="([^"]*)" color="([^"]*)"/>', p):
            fonts[m.group(1)] = (int(m.group(2)), m.group(3).split("+")[-1], m.group(4))
    return pages, fonts

def frags(p, fonts):
    out = []
    for m in re.finditer(r'<text top="(\d+)" left="(\d+)" width="(\d+)" height="(\d+)" font="(\d+)">(.*?)</text>', p):
        top, left, w, h, f, t = m.groups()
        raw = html.unescape(t)
        out.append(dict(top=int(top), left=int(left), w=int(w), size=fonts[f][0], color=fonts[f][2], it="<i>" in raw, t=re.sub(r"</?[ib]>", "", raw)))
    return out

def lines_of(fr):
    fr = sorted(fr, key=lambda f: (f["top"], f["left"]))
    lines = []
    for f in fr:
        if lines and abs(f["top"] - lines[-1][0]["top"]) <= 3 and f["left"] >= lines[-1][-1]["left"] - 1:
            lines[-1].append(f)
        else:
            lines.append([f])
    return lines

def squash(s):
    return re.sub(r"[  ]+", " ", s)

def text_of(line, emph=True):
    out = ""
    prev = None
    for f in line:
        t = squash(f["t"])
        if prev is not None and f["left"] - (prev["left"] + prev["w"]) > 1.5 and not out.endswith(" ") and not t.startswith(" ") and not t.startswith((",", ".", ";", ":", ")", "”", "’", "!", "?")) and not out.endswith(("(", "“", "‘", "[")):
            out += " "
        prev = f
        if emph and f["it"] and t.strip():
            lead = t[: len(t) - len(t.lstrip())]
            trail = t[len(t.rstrip()):]
            t = f"{lead}*{t.strip()}*{trail}"
        out += t
    out = out.replace("*" + "*", "")  # adjacent italic runs
    return re.sub(r"\*\s*\*", " ", out) if False else out

def label_text(line):
    return "".join(f["t"] for f in line).replace(" ", "").replace(" ", "")

def classify(line, state):
    f0 = line[0]
    top = f0["top"]
    t = "".join(f["t"] for f in line).strip()
    if top < 50:
        return "HDR"
    if top > 830:
        return "FTR"
    if t.replace("·", "").replace(" ", "") == "":
        return "ORN"
    size, col, it = f0["size"], f0["color"], f0["it"]
    compact = label_text(line)
    toks = t.split()
    spaced = len(toks) >= 4 and sum(1 for k in toks if len(k) == 1) >= 0.6 * len(toks)
    if not it and compact.upper() == compact and len(compact) >= 3 and ((size <= 12 and col in ("#a9802f", "#6c6152", "#8a4b2a", "#2b2620")) or (spaced and size <= 14)):
        return "LABEL"
    if size >= 18:
        return DISP
    if size == 13 and col == "#3a332b":
        return SA
    if size == 13 and col == "#8a4b2a":
        return VS
    if size <= 12 and col == "#6c6152":
        return VA
    if size == 13 and col == "#6c6152":
        return GL
    if size == 16:
        return "S16E" if col == "#a9802f" else "S16"
    if size == 14 and f0["color"] == "#a9802f" and it and f0["left"] <= 75:
        return NT
    if size == 14:
        if f0["left"] >= 96 and it:
            return VT
        if 82 <= f0["left"] <= 86:
            return PT
        return EN
    if size == 13 and col == "#2b2620":
        return RV
    return "OTHER"

def main(pdf, out):
    pages, fonts = load(pdf)
    blocks = []  # (tag, text, page, first_top, last_top, last_w, maxw)
    cur = None
    pitches = {}
    for pn, p in enumerate(pages, 1):
        if pn < 8:
            continue
        ls = lines_of(frags(p, fonts))
        if pn >= 131 and False:
            pass
        in_table = False
        for ln in ls:
            k = classify(ln, None)
            if pn in TABLES:
                c = label_text(ln).replace("·", "")
                if not in_table and k not in ("HDR", "FTR") and c.upper().startswith(TABLE_START[pn]) and ln[0]["size"] <= 14 and not ln[0]["it"] and ("".join(f["t"] for f in ln).strip() != "ACT" or True) and (k == "LABEL" or c.startswith(TABLE_START[pn])):
                    in_table = True
                    cur = None
                    head, rows = TABLES[pn]
                    blocks.append(dict(tag="TABLE", text=head, page=pn))
                    for r in rows:
                        blocks.append(dict(tag="ROW", text=r, page=pn))
                    continue
                if in_table:
                    if k == SA or k in ("S16", "S16E") or (k == "LABEL" and label_text(ln).startswith(KNOWN_LABELS)) or k in ("HDR", "FTR"):
                        in_table = False
                    else:
                        continue
            if k in ("HDR", "FTR", "ORN"):
                if k == "HDR":
                    blocks.append(dict(tag="@HDR", text=" ".join(squash("".join(f["t"] for f in ln)).split()), page=pn))
                continue
            top = ln[0]["top"]
            w = sum(f["w"] for f in ln)
            right = max(f["left"] + f["w"] for f in ln)
            plain_tags = (SA, VS, VT, VA, "S16", "S16E", DISP)
            txt = text_of(ln, emph=k not in plain_tags)
            if k == "LABEL":
                cur = None
                blocks.append(dict(tag="@@", text=label_text(ln), page=pn, spaced="".join(f["t"] for f in ln)))
                continue
            # continue the current paragraph?
            if cur and cur["tag"] == NT and k == EN and cur["page"] == pn and 0 <= top - cur["last_top"] <= 26:
                k = NT
            if cur and cur["tag"] == k and cur["page"] == pn and top - cur["last_top"] <= {SA: 24, EN: 26, PT: 25, RV: 24, VT: 26, VS: 24, VA: 24, NT: 26, GL: 24, "S16": 34, "S16E": 34}.get(k, 22) and top - cur["last_top"] >= 0 and not (k == NT and ln[0]["color"] == "#a9802f" and ln[0]["it"]):
                cur["text"] = join(cur["text"], txt, k == VS)
                cur["last_top"] = top
                cur["right"] = right
                continue
            if cur and cur["tag"] == NT and k == EN and cur["page"] == pn - 1 and top < 100 and cur["last_top"] > 735:
                k = NT
            if cur and cur["tag"] == k and cur["page"] == pn - 1 and top < 100 and cur["last_top"] > 735 and (cur["right"] >= 535 or not ends_sentence(cur["text"])) and k in (SA, EN, PT, RV, VT, NT, GL, VS, "S16", "S16E"):
                cur["text"] = join(cur["text"], txt)
                cur["page"] = pn
                cur["last_top"] = top
                cur["right"] = right
                continue
            cur = dict(tag=k, text=txt, page=pn, last_top=top, right=right)
            blocks.append(cur)
    # an attribution that was cut by the page foot: "(Ut‐" at the end of the verse, "paladeva, …)" after it
    for i, b in enumerate(blocks):
        if b["tag"] == VT:
            m = re.search(r"\s*\(([^()]*)\u2010$", b["text"])
            nxt = next((c for c in blocks[i + 1:] if c["tag"] != "@HDR"), None)
            if m and nxt and nxt["tag"] == VA:
                b["text"] = b["text"][: m.start()]
                nxt["text"] = "(" + m.group(1) + nxt["text"]
    with open(out, "w", encoding="utf8") as o:
        for b in blocks:
            if b["tag"] == "@HDR":
                o.write(f"@HDR {b['text']}\n")
            elif b["tag"] == "@@":
                o.write(f"@@ {b['text']}\n")
            else:
                o.write(f"{b['tag']}: {tidy(b['text'])}\n")
    print(len(blocks), "blocks", collections.Counter(b["tag"] for b in blocks))

def ends_sentence(t):
    return bool(re.search(r"[.?!:;|”’)\]—]\**$", t.rstrip()))

def join(a, b, verse=False):
    a = a.rstrip()
    b = b.lstrip()
    if verse:
        return a + " / " + b
    if a.endswith("‐"):
        return a[:-1] + b
    if a.endswith("*‐"):
        return a[:-2] + "*" + b
    if a.endswith("-") and not a.endswith(" -"):
        return a + b
    return a + " " + b

def tidy(s):
    s = squash(s).strip()
    s = s.replace("\u2010* *", "").replace("\u2010 ", "")
    s = re.sub(r"\*\s*\*", " ", s) if False else s
    s = s.replace("**", "")
    s = re.sub(r"\*([^*]*)\*\s*\*([^*]*)\*", lambda m: f"*{m.group(1)} {m.group(2)}*" if False else m.group(0), s)
    s = re.sub(r"\s+([,.;:!?)”’])", lambda m: m.group(0).lstrip() if m.group(1) in ",.;:!?)”’" and False else m.group(0), s)
    return s.strip()

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
