# Visarga Desk and members' area: what we have decided to include

A brief for the visual design pass. It lists what exists, what is decided but not built, and what is still open, so the design can show all three. Drafted 3 December 2026 from the build so far and the earlier handoffs (`HANDOFF.md` boards 29–33 and `docs/launch-2026-12/HANDOFF.md` board 10).

Status words used below: **Built** (working on the site now) · **Decided** (agreed, not built) · **Open** (needs a decision, with a suggestion).

---

## 1. Who uses it

| Person | How they are known today | What they need |
|---|---|---|
| **Reader** | Not signed in, or a free account | Nothing in the Desk. Texts are free. |
| **Member** | Paid membership (Stripe), or an email in `MEMBER_EMAILS` | The members' area (section 4). |
| **Editor** | An email in `MEMBER_EMAILS` (no separate role yet) | The Desk: add and publish texts, check them, manage the shelf. |
| **Admin / general editor** | Same list today | Everything above, plus money, people and numbers. **Open:** separate editor and admin roles before more editors join. |

The Desk is private (not indexed, hidden from non-editors). Editors reach it from the **Desk** button on their account page and from the members' area.

## 2. What the Desk does today (Built)

- **Add a text.** Upload a translator's manuscript in the standard layout (Markdown, with a downloadable template). Choose which text on the shelf it is.
- **Check.** The importer reports every departure from the layout, by line, and shows exactly what it found: counts, front and back matter, Devanāgarī against transliteration.
- **Preview.** The draft is shown on the site's own reader pages, for editors only.
- **Publish** as a numbered version; **unpublish**; **delete a draft**. A published upload appears within a minute, with no new build.
- Lists of drafts and published uploads.

Not yet (Built gaps, from `KNOWN_ISSUES.md`): uploads are not in the API, search, `/llms.txt` or the shelf lists; Word and PDF are not accepted; republishing replaces the previous version (no kept history for uploads); no Sanskrit commentary tab or variant readings for uploads.

## 3. What the Desk should include (Decided unless marked)

Grouped as the sidebar would be. The existing design language puts these in an indigo sidebar with a gold "DESK" label and count badges.

### 3.1 Home (today)
- A greeting and **what needs attention**: drafts waiting, uploads with check errors, new waiting-list sign-ups, readings awaiting a decision, applications, members whose payment failed.
- Quick actions: Add a text, Open the review queue, Prepare a release.
- Recently published; the library at a glance (live texts, texts in translation, texts still to do).

### 3.2 Texts and the shelf
- **The corpus planner:** all 178 texts in five collections, each with a status (live, in translation, to do), the editor, source edition and e-text, licence status. **Built in part** (the shelf shows Completed / Still to do; the planner is not an editing screen yet).
- Per text: live version, pages, last updated, the source file it was built from, Sanskrit licence (Muktabodha CC BY-NC, not cleared for commercial use), translation licence (CC BY-SA 4.0).
- **Add a text** (3.2a below) and **re-import** a changed source document.
- Decided: **corpus sheet changes** such as merging a commentary row into its root text (the Nyāyabindu and its Ṭīkā are one translation but two rows).

**3.2a Add or update a text.** Upload (now Markdown; later Word/PDF) → automatic check → preview → publish as v0.x → versions kept with a changelog. Show the check as a clear pass/fail report with line numbers and a "fix and re-upload" loop. **Decided:** uploads appear in search, API, shelf and MCP like built-in texts.

### 3.3 Review queue (Decided; from boards 29–30)
- Readings and renderings offered by editors or readers ("the editors' table"), each with the passage, the proposed change shown in context, rationale and sources, discussion.
- **Four decisions:** adopt as the rendering; show in the apparatus; keep on record; decline (with a kind reason). A note to the contributor, pre-filled from a template. "Record and send" writes to the changelog and the text's history page.
- Filters: All / Renderings / Notes / Oldest first; age in days, in rust when over 14.

### 3.4 Releases and history (Decided; board 31)
- Version steps for a text: changes in this version (full comparison) → changelog → outputs generated from the frozen text (web with permanent links, plain text/TEI, DOI deposit, print PDF later) → publish. Publish is disabled with a stated reason until required steps are done.
- **Revision history page** for each text (public) and compare any two versions (a member feature).
- Credits: every contributor with an adopted reading is named.

### 3.5 Members and billing (Payments **Built, not yet switched on**; screens Decided)
- A **members list**: email, plan (member year/month, reduced, founding, teacher, gift, editor), started, access until, how they joined, Stripe link.
- Counts by plan; **founding places left** (of 200).
- **Manual grants:** teachers' free memberships approved by hand, comps, editors. Cancel or extend with a reason.
- Payment status: recent webhooks, failed payments, cancellations **with the reason given**.
- **Decided:** Stripe handles payment, tax (Stripe Tax) and the customer portal; the Desk only reads state and grants exceptions.

### 3.6 Waiting lists and email (Built storage; screens Decided)
- Lists that exist: founding places, weekly verse, editors' table, reading rooms, adopt-a-text, institutions, print editions, teacher membership, and a "tell me when it is ready" list for each text.
- Per list: size, growth, the gate it waits for (for example 150 for reading rooms, 5 texts for institutions) with a progress bar, export.
- **Weekly verse** (Decided, not built): choose the sūtra, write the note, preview the email, send through Kit. Show history and open rates.

### 3.7 The numbers (Decided; board 10, admin only)
Monthly review of five numbers, each against last month: readers and the share who open a free account; free accounts that become members; cancellations with reasons; which study materials members open most; waiting-list sizes. Targets for end 2027: **120 members, 1,200 free accounts**. Founding members [n of 200]; counts for reduced, teachers, gifts.

### 3.8 Study layer content (Decided)
- What study material each text has: word by word, unfolding, pointing for contemplation, editorial readings, reasons for renderings. Show coverage as a grid (texts × layers) so gaps are visible. **Built:** only the Heart of Recognition has study material.
- Gating is one rule: the text is always free; study material shows a preview to non-members. The Desk should show each layer's gate state.

### 3.9 Research gaps reports (Decided, not to start until 50 texts are live; plan in `docs/research-gaps/PLAN.md`)
- Machine-drafted reports on two lenses (gaps by discipline; scholar-practitioner gaps), each gap with exact citations to the archive and a statement of what the literature already covers.
- **Editor reviews every gap:** accept, edit, reject; failed citations are removed automatically; publish to members as a dated, versioned report with a machine-work disclosure.

### 3.10 People and applications (Decided; board 33)
- Applications to join the editors' table: position, ORCID, training, referee status, sample rendering. Decisions: seat as editor / invite as general editor / ask for more / not now. Sending the contributor agreement goes to the editorial board first.
- Tabs: Applications, Editors, Patrons. Counts by rung.

### 3.11 Edition funds and payouts (Decided, later; admin only; board 32)
- A fund per text: balance, this year's income, editors and points, next payout. Payout preview by points; approve and record (payments happen outside the site at first). Annual statements; a public ledger link.

### 3.12 Settings and health (Decided)
- Connections and their state without showing secrets: sign-in (Neon), database, payments (Stripe: keys present, webhook seen, last event), email (Kit), domains (`visarga.online`, `visarga.vercel.app`) and the sign-in allowed-domains reminder.
- Site rules shown as a checklist: the public site never names the editors or organisation (a check runs on every build); licence lines; the machine-work disclosure.
- Who is an editor or member by hand (the current `MEMBER_EMAILS` list becomes a screen).

## 4. The members' area (Built in part)

For paying members, signed in. It lives at **Study** in the main menu (Built as a first page) and in **Your account**.

- **Pick up where you left off** (Built): your place in each text.
- **Study material by text** (Built): what each text offers, with links.
- **Search across all texts** for Sanskrit terms and themes, with filters (Built).
- **Your account** (Built): plan, billing portal to change card, switch plan or cancel (Built, needs payments switched on), sign out.
- **Decided, not built:** private notes and highlights; exports (PDF, flashcards); compare any two versions of a text; the monthly **Notebook** (a members' essay on one hard passage, opening paragraphs public); published research-gaps reports; a "my reading" overview (texts begun, finished).
- **Non-members** who open Study see what the layer is and the join options, not an empty page.

## 5. Rules the design must respect

- **Language:** "Pull up a chair; don't fill in a form." Use "version", "reading", "edition"; "Declined" appears only in the Desk, with a kind reason.
- **Look:** the edition style: paper background, white cards with 1px rule borders, indigo-deep sidebar, gold count badges, IBM Plex Sans for all Desk controls, status tags in capitals with square corners, initials in 40px circles. Tokens are in `src/styles/tokens.css`.
- **Responsive:** under 900px the sidebar becomes a top bar with a menu; list and detail become two screens.
- **Independence:** nothing on the public site names the people or organisation behind it. The Desk is private, so the design may use names there.
- **Honesty about state:** anything not yet built should show as "opens at launch" or be omitted, never pretend.
- **No secrets on screen:** keys and webhook secrets are never shown, only whether they are set.

## 6. Questions for the design pass

1. One Desk with a members' area inside it, or two separate spaces (a Desk for editors, a Study home for members) that share a look? The build treats them as two.
2. How should an editor with only part of the access (say, add texts but not see money) be shown? Roles are not built.
3. What is the first screen an editor needs each morning: the queue of things to decide, or the state of the shelf?
4. How should the upload check read for a non-technical editor (pass/fail, then a short list of fixes with line numbers)?
5. Should members see a dashboard of their own reading (progress across texts, what is new since their last visit), or only the shelf and search?
6. Where does the monthly numbers review sit, and who may see it?

## 7. Data the screens can draw on today

Texts and sections (178 rows); drafts and published uploads (versions); memberships (email, plan, founding flag, Stripe customer, start and end, cancel reason); waiting-list sign-ups by list; reading progress per signed-in reader; the live texts and their segments; search index; sign-in accounts (Neon). Not yet recorded: study-material opens, cancellation reasons collected at cancel, review-queue items, application forms, funds ledger, Notebook issues.
