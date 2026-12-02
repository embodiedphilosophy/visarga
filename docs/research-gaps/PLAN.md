# Research gaps: a members' feature (planned, not started)

**Decision (general editor, 2 Dec 2026): option A, editor-reviewed reports. Do not start until at least 50 texts are live on the site.** At the time of writing, five are.

## What it is

An agent works over the whole archive and drafts reports on two lenses. An editor reviews each gap and publishes the report to members, dated and versioned.

1. **Gaps by discipline.** Questions that bringing the texts together raises for philosophy of mind, cognitive science, religious studies, history, philology, aesthetics and performance theory, psychology, comparative philosophy, and other fields (not only Indology).
2. **Scholar-practitioner gaps.** Places where the textual and historical record revises or deepens how the teachings are understood from the inside (an emic reading). Phrased as questions the record raises, not as corrections to a tradition.

## How a report is made

1. **Read the archive.** Cross-text digest: terms used differently in different texts, tensions, quotations of one text in another, schools and works cited. Every item carries an exact page citation.
2. **Research the field.** Web search for what current scholarship already says on each point.
3. **State each gap** as: the claim; the passages that support it; what the literature already covers (with links); why it is still open; confidence.
4. **Check citations mechanically.** Every cited passage must exist in the archive; every web source must load. A gap with a failed citation is removed.
5. **Review and publish.** An editor accepts, edits or rejects each gap. The report states it was machine-drafted, with the model and date, as the Method page's "machine work disclosed" standard requires.

## Build order (when the trigger is met)

1. The corpus digest and the citation checker (no API key needed).
2. A Desk workflow for reports: draft, review, publish, with the disclosure label.
3. The agent run (needs an Anthropic API key, added to Vercel as a secret, and a budget).
4. A members' page for the published reports, linked from search.
5. Later: an on-demand "ask the archive" for members, limited to the archive, as a separate decision.

## Known risks

Invented citations (handled by step 4), overclaiming novelty (each gap must say what the literature already covers), and prescriptive claims about practice (phrase as questions). Reports on a small archive are preliminary and must say so.
