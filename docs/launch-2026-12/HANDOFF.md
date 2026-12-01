# Visarga: launch handoff (December 2026)

*An update to `BRIEF.md` for Claude Code. Prepared 1 December 2026 from "Visarga — Business Plan, revised December 1, 2026" and the ten launch mockups in `mockups/`.*

---

## 0. How to use this (for Jake)

You don't need to use git or move files by hand. Claude Code will do it.

1. Unzip `visarga-launch-handoff.zip`. You'll get a folder with this file and a `mockups` folder.
2. Open Claude Code in the `visarga` repository.
3. Drag the whole unzipped folder into the Claude Code chat.
4. Paste this as your message:

> I've attached a folder called visarga-launch-handoff. Copy it into the repo at `docs/launch-2026-12/`, keeping the folder structure, then commit it on a new branch and open a pull request. You handle all the git steps. Then read `docs/launch-2026-12/HANDOFF.md` in full. Where it conflicts with BRIEF.md, HANDOFF.md wins. Before writing code, reply with (a) what changes to the plan and schema you'd make, (b) the order you'd build the pages in, and (c) any questions about the open items in section 9. Wait for my OK before building.

---

## 1. What changed since BRIEF.md

`HANDOFF.md` overrides `BRIEF.md` wherever the two disagree. Everything in BRIEF.md not mentioned here still stands, including the reader structure, the versioning and citation model, URLs, accessibility rules, and Sanskrit typography rules.

| Topic | BRIEF.md (Oct 2026) | Now (Dec 2026) |
|---|---|---|
| Identity | Front end for Tarka Translations; Tarka linked | **Independent.** No mention of or links to Tarka, Embodied Philosophy, or Jake anywhere on the public site. |
| Credit | Named general editor per text, bylines | All work credited to **"the Visarga editors"**. No public editor names. Contact: `editors@[domain]`. Keep `general_editor_id` internally; never render it publicly. |
| Look | Riso: Syne / EB Garamond / Courier Prime, red ink | **Edition style** (section 3): indigo, madder, gold; Newsreader / IBM Plex Sans. |
| Paid products at launch | Membership, institutions, reading rooms, patrons, print | **One product: membership.** Everything else is "Coming to Visarga" with a public waiting list and a stated gate (section 5). |
| Payments | Stripe direct | A **merchant of record** (handles VAT and sales tax). Provider is undecided (section 9). Keep billing behind an interface. |
| Licence | Open decision | **Decided.** Translations and commentary: **CC BY-SA 4.0**. Sanskrit: Muktabodha e-text **M00350**, from KSTS vol. 3, ed. J. C. Chatterji (1911), **CC BY-NC 4.0**. Show both on every text page. |
| Editors' application, proposals, review queue | Phase 2 | **Deferred** (the "Editors' table" programme). Build the data model so it can come later. Build no public UI for it now. |
| Variant readings | Not specified | **Open to all**, on every sūtra page. |
| Launch | – | **Spring 2027**, with a founding-member page live before launch. |

---

## 2. Open vs members (the gating rule)

The text is always open. Members pay for the study layer. **Every members-only item shows an open preview** (a first row, first lines, or a faded excerpt), never a blank lock.

| Open to everyone | Members only (with an open preview) |
|---|---|
| Sanskrit (Devanāgarī and IAST) | Word-by-word analysis |
| Translation and commentary | Lexicon |
| Variant readings | Editorial readings (short essays on a sūtra) |
| Version history and citations | "Why this rendering" (the reasons behind each choice) |
| Free account: save your place, reading history | Study guides |
| The weekly verse email | Compare versions; search the Sanskrit |
| | Private notes and exports (PDF and others) |
| | The monthly **Notebook** |

Implement gating in one place (for example `canAccess(user, feature)`), with the preview content returned by the server for everyone and the full content only for members. Don't hide member content with CSS alone.

---

## 3. Design system (replaces BRIEF.md section 7)

**Feel:** a scholarly edition, calm and generous. Serif text, quiet sans labels, one deep indigo band per page, thin rules, a light halftone texture on dark panels only.

**Colour tokens**

| Token | Hex | Use |
|---|---|---|
| `indigo` | `#2E3F7F` | links, Devanāgarī, accents, primary panels |
| `indigo-dark` | `#1F2C5C` | header, dark bands, Desk sidebar |
| `indigo-tint` | `#DCE2F4` | text on dark, light badges |
| `madder` | `#9C3B22` | eyebrow labels, small accents |
| `gold` | `#D9A441` | primary buttons, Members tag, highlights on dark |
| `ochre-text` | `#7F5B1F` | gold-family text on light ground (passes contrast) |
| `paper` | `#F6F3EC` | panels, alternate bands |
| `page` | `#FBF9F4` | page ground |
| `paper-3` | `#E2DCCF` | hairlines inside panels, progress tracks |
| `rule` | `#D9D4C7` | borders and rules |
| `ink` | `#1B1A17` | text |
| `text` | `#3A3832` | secondary text |
| `pine` | `#20302A` | occasional dark alternative band |
| `logo-rust` | `#C25A3C` | lower dot of the logo only |

Never set small text in `gold` on a light ground; use `ochre-text`.

**Type** (Google Fonts)

- **Newsreader**: headlines (500, sentence case), body, translations (21px on sūtra pages, line-height 1.7)
- **IBM Plex Sans**: navigation, labels, metadata, buttons, tables, the Desk
- **Eyebrow labels**: Plex 600, 12px, capitals, letter-spacing 3px, `madder` on light, `gold` on dark
- **Noto Serif Devanagari**: all Devanāgarī, in `indigo`

**Logo:** two stacked dots, `gold` above `logo-rust`, beside the wordmark **VISARGA** (Newsreader 500, letter-spacing 4px). In the Desk, add a small gold "DESK" label.

**Halftone** (dark panels only):
```css
.ht{background-image:radial-gradient(rgba(246,243,236,0.16) 1.2px,transparent 1.5px);background-size:7px 7px}
```

**Components:** the gold **MEMBERS** tag (Plex 600, `ink` on `gold`); a members' panel (white card, `rule` border, faded preview, a "Join" line); status pills (`indigo-tint` for live, pale gold with `ochre-text` for "gate not met"); a citation box on `paper`; progress bars (8px, `paper-3` track, `indigo` or `gold` fill).

---

## 4. The mockups

`mockups/png/` holds full-page screenshots. `mockups/html/` holds the same pages as standalone HTML files, which open in any browser and link to each other. They are **design references, not production code**: rebuild them as components on the tokens above, and don't copy the inline styles. Text in `[brackets]` is a placeholder.

All pages must work at 375px wide (see BRIEF.md section 7, Accessibility). The mockups are drawn at 1440px (the email at 720px).

### 01 · Founding page (`/`, before launch) — `01-founding`

A single page that is live from now until launch, replaced by the home page at launch.

- Indigo hero with the logo, a one-line description, and the **founding membership card**: $60 a year for life, first 200 only, and a live count of places claimed ("[n] of 200").
- Three sūtra previews (Devanāgarī, IAST, English).
- Open vs members, in two columns (section 2).
- FAQ, and a footer with licences and `editors@[domain]`.
- **Data:** founding count from the billing provider (or a `founding_members` count), and a hard stop at 200 (the card then switches to the normal Member price).

### 02 · Home (`/`) — `02-home`

- **Nav:** Texts · Study · Coming · Our method · Sign in · **Join** (gold button).
- **Hero:** the Visarga cover of *The Heart of Recognition* and a "Start reading" button.
- **The shelf:** one live text (*Pratyabhijñāhṛdaya*, v0.9) and three planned texts with a "planned" status.
- **Two-layer sūtra preview:** an open sūtra above, locked study items below with previews.
- **Weekly verse** signup (Kit).
- **Four price tiers:** Reader (free), Member, Reduced rate, Founding (while places remain).
- **Coming strip:** the five programmes, linking to `/coming`.

### 03 · Sūtra page (`/t/{text}/{segment}`) — `03-sutra`

The heart of the site. It uses BRIEF.md section 5.2 for structure, with these changes:

- **Location bar:** previous / "Sūtra 1 of 20" / next on the left; version (v0.9), last updated, history, cite and "save my place" on the right.
- **Open:** Devanāgarī, IAST, translation (large), the commentary (first paragraphs, then "Continue the commentary"), and **variant readings** with manuscript sigla and source line.
- **"Studying this sūtra":** three members' panels, each with a faded open preview: word by word (first row shown); why this rendering; editorial reading. Then a band reading "Read the full study of all twenty sūtras" with Join and Reduced rate buttons.
- **Sidebar:** contents; a citation box ("The Visarga editors, trans., *The Heart of Recognition*, v0.9, sūtra 1. Visarga, [date]. [permalink]"); sources and licences; a free-account prompt.

### 04 · Join (`/join`) — `04-join`

- **Plans:** Reader free; Member $8 a month or $80 a year; Reduced rate $4 a month (honour system, no proof asked); Founding $60 a year for life (first 200); Gift $80.
- The open vs members table.
- **Teachers:** a free membership on request (a short form; approved by hand from the Desk).
- FAQ (cancelling, the reduced rate, what stays open).

### 05 · Coming to Visarga (`/coming`) — `05-coming`

Five programmes, each with what it is, its **gate** (what must be true before it opens), its earliest date, and a **waiting-list form** (email only).

| Programme | Gate | Earliest |
|---|---|---|
| Editors' table | First text at v1.0, plus a review process | Late 2027 |
| Reading rooms | 150 on the waiting list, plus a leader | 2028 |
| Adopt a text | Able to receive gifts, with a public ledger | 2029 |
| Institutional licences | 5 texts live | 2029 |
| Print editions | Stable version, a publisher, and Sanskrit rights | 2029 |

Below that is the release schedule for texts. **Data:** `waitlists` (programme, email, created_at, source), one list per programme.

### 06 · Our method (`/method`) — `06-our-method`

The five editorial standards, how credit works ("the Visarga editors"), a licences table, and sources text by text.

### 07 · Reader's account (`/account`) — `07-account`

Continue reading ("Pick up at Sūtra [n]"), weekly verse on or off, member previews for free accounts, the person's waiting lists, and account settings. Members also see their plan and billing link (to the provider's portal).

### 08 · Weekly verse email — `08-weekly-verse-email`

A 720px email (sent through Kit): one sūtra in Devanāgarī, IAST and English, a short note, a link to the page, and a members' box previewing that week's study material. Build it as a Kit template; the content comes from the site (one verse per week, chosen in the Desk).

### 09 · The Notebook (`/notebook/{slug}`) — `09-notebook`

A monthly members' essay on one hard passage. The sample is "The head you can never step on", on the Trikasāra verse quoted in Sūtra 1.

- The header and **opening paragraphs are open**; the rest is members only.
- Margin notes beside the text.
- A sidebar lists earlier issues; there's a "Download as PDF" link and an "Add to my notes" link.
- Each issue links to the sūtras it discusses.
- **Data:** `notebook_issues` (number, slug, title, standfirst, published_at, open_body, member_body, related segment_keys).

### 10 · The numbers (`/desk/numbers`, admin only) — `10-desk-numbers`

A monthly review screen in the Desk (indigo-dark sidebar: Today, Review, Releases, Members, Waiting lists, The numbers).

- **The five numbers**, each compared with last month:
  1. Readers, and the share who make a free account
  2. Free accounts that become members
  3. Members who cancel (with reasons, gathered at cancellation)
  4. Which study materials members open most
  5. The size of each waiting list
- **Waiting lists against their gates** (a table with progress bars where the gate is a number, such as 150 for reading rooms or 5 texts for institutions).
- **Targets for end of 2027:** 120 members, 1,200 free accounts.
- **Founding members:** [n] of 200, plus counts on the reduced rate, teachers and gifts.
- Export as CSV. Show only counts, never individual readers' names.
- **Data:** privacy-friendly page analytics (for example Plausible or Vercel Analytics) for readers; `study_events` (member, feature, segment, timestamp) for number 4; cancellation reasons from the billing provider's webhook or an exit form.

---

## 5. Schema additions

Add these to the BRIEF.md data model:

- `plans`: reader, member_monthly, member_annual, reduced, founding, gift, teacher (price, interval, provider product id, active).
- `memberships`: add `plan`, `provider` (the merchant of record), `provider_customer_id`, `is_founding`, `cancel_reason`.
- `gifts`: purchaser, recipient email, code, redeemed_at.
- `teacher_requests`: name, email, where they teach, status, decided_by.
- `waitlists`: programme (enum of the five), email, created_at.
- `programmes`: slug, title, description, gate text, gate target (number or null), earliest (free text), status (`announced | open`).
- `weekly_verses`: segment_key, send_date, note, kit_broadcast_id.
- `notebook_issues`: as in section 4, 09.
- `study_events`: as in section 4, 10.
- `rendering_reasons`: the "why this rendering" notes, per segment and span (members only).
- `editorial_readings`: short essays per segment (members only).
- `variant_readings`: segment_key, lemma, readings with sigla, source (open).

Keep the BRIEF.md editorial tables (`proposals`, `editor_applications` and the rest) in the schema, unused for now.

---

## 6. Revised build phases (replaces BRIEF.md section 8)

1. **Founding page.** Page 01, a waiting list for launch, founding checkout through the merchant of record, and the 200-place counter. *Done when* someone can pay $60 and the counter moves.
2. **Read the first text.** Pages 02, 03 and 06, the full Pratyabhijñāhṛdaya at v0.9, variant readings, citations, free accounts and "save my place". *Done when* all 20 sūtras read well on a phone and a free account remembers your place.
3. **Membership.** Pages 04 and 07, all plans (including reduced, gift and teacher), gating with previews, and the member study layer for at least sūtras 1–4. *Done when* a member sees the full study panels and a free reader sees the previews.
4. **Around the text.** Page 05 (waiting lists), page 08 (weekly verse via Kit), page 09 (the Notebook), page 10 (the numbers).
5. **Later, behind their gates:** the editors' table, reading rooms, adopt a text, institutions, print. Each one starts only when Jake confirms its gate is met.

---

## 7. Content rules

- **No names.** Don't show Jake, Tarka, Embodied Philosophy, or any editor's name on public pages, in emails, in metadata, or in PDF exports. The credit is "the Visarga editors".
- **Placeholders:** `[domain]`, `[Merchant of record]`, `[n]`, `[date]` and `[month]` appear in the mockups. Use config values or real data; never ship a bracket.
- **Copy:** the mockups' wording is a good draft, and Jake may revise it. The Notebook's back-issue titles are invented examples.
- **Sanskrit:** copy text from the edition source files; never retype Devanāgarī. Generated Devanāgarī stays flagged "unproofed" (BRIEF.md section 6).

---

## 8. Files in this folder

```
HANDOFF.md                    this document
mockups/png/01-founding.png   … 10-desk-numbers.png    full-page screenshots (2x)
mockups/html/01-founding.html … 10-desk-numbers.html   standalone, linked HTML mockups
```

---

## 9. Still open (ask Jake)

1. **Domain.**
2. **Merchant of record** (for example Paddle or Lemon Squeezy). It needs to support subscriptions, a capped founding offer, gift purchases and a customer portal.
3. **Kit:** use EP's existing Kit account with a separate list, or a new account? (Independence suggests a new account.)
4. **Analytics** provider for the readers count.
5. **Launch date** within spring 2027, and when the founding page goes live.
6. Whether **v0.9** is the launch version, or a v1.0 is released at launch (this affects the editors' table gate).
