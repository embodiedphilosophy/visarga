import {
  boolean,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  serial,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

/* ── Enums ───────────────────────────────────────────────────────────── */

export const doorLevel = pgEnum("door_level", ["open_door", "some_sanskrit", "deep_water"]);
export const tier = pgEnum("tier", ["launch", "in_progress", "P1", "P2", "P3"]);
export const segmentKind = pgEnum("segment_kind", [
  "opening", "mangala", "intro", "root", "commentary", "colophon",
]);
export const sanskritRole = pgEnum("sanskrit_role", ["verse", "introduction", "commentary"]);
export const noteKind = pgEnum("apparatus_kind", ["variant", "ksts", "gap-tail"]);
export const devanagariStatus = pgEnum("devanagari_status", ["unproofed", "proofed"]);
export const renderingStatus = pgEnum("rendering_status", [
  "in_text", "on_record", "under_review", "declined",
]);
export const roleName = pgEnum("role_name", ["admin", "general_editor", "editor", "member"]);

/* ── Corpus ──────────────────────────────────────────────────────────── */

export const collections = pgTable("collections", {
  id: serial("id").primaryKey(),
  number: integer("number").notNull().unique(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  clothColour: text("cloth_colour").notNull().default(""),
  sort: integer("sort").notNull().default(0),
});

export const collectionSections = pgTable(
  "collection_sections",
  {
    id: serial("id").primaryKey(),
    collectionId: integer("collection_id").notNull().references(() => collections.id),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    sort: integer("sort").notNull().default(0),
  },
  (t) => [uniqueIndex("collection_sections_slug").on(t.slug)],
);

export const people = pgTable("people", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").unique(),
  affiliation: text("affiliation"),
  position: text("position"),
  orcid: text("orcid"),
  creditName: text("credit_name"),
  initials: text("initials"),
  initialsColour: text("initials_colour"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const texts = pgTable("texts", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  collectionId: integer("collection_id").notNull().references(() => collections.id),
  sectionId: integer("section_id").references(() => collectionSections.id),
  sort: integer("sort").notNull().default(0),
  titleIast: text("title_iast").notNull(),
  devanagariTitle: text("devanagari_title").notNull().default(""),
  englishTitle: text("english_title"),
  author: text("author").notNull().default(""),
  dateText: text("date_text"),
  place: text("place"),
  kind: text("kind"),
  commentaryOnId: integer("commentary_on_id"),
  approxUnits: text("approx_units"),
  tier: tier("tier"),
  wave: integer("wave"),
  doorLevel: doorLevel("door_level"),
  generalEditorId: integer("general_editor_id").references(() => people.id),
  featured: boolean("featured").notNull().default(false),
  description: text("description").notNull().default(""),
  /** Internal verification notes from the corpus sheet. Never shown publicly. */
  verifyNote: text("verify_note"),
  sourceEdition: text("source_edition"),
  etext: text("etext"),
});

export const textDivisions = pgTable("text_divisions", {
  id: serial("id").primaryKey(),
  textId: integer("text_id").notNull().references(() => texts.id),
  key: text("key").notNull(),
  title: text("title").notNull(),
  description: text("description"),
  ordinal: integer("ordinal").notNull(),
});

/* ── Sources and licences ────────────────────────────────────────────── */

export const sources = pgTable("sources", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  basedOn: text("based_on"),
  credit: text("credit"),
  licenceName: text("licence_name").notNull(),
  licenceUrl: text("licence_url"),
  /** Must be true before this source's text goes into anything sold, exported or printed. */
  commercialCleared: boolean("commercial_cleared").notNull().default(false),
  notice: text("notice"),
});

export const textSources = pgTable(
  "text_sources",
  {
    textId: integer("text_id").notNull().references(() => texts.id),
    sourceId: integer("source_id").notNull().references(() => sources.id),
    role: text("role").notNull(),
  },
  (t) => [primaryKey({ columns: [t.textId, t.sourceId, t.role] })],
);

/* ── Versioned content ───────────────────────────────────────────────── */

export const releases = pgTable(
  "releases",
  {
    id: serial("id").primaryKey(),
    textId: integer("text_id").notNull().references(() => texts.id),
    version: text("version").notNull(),
    isEdition: boolean("is_edition").notNull().default(false),
    changelog: text("changelog").notNull().default(""),
    publishedAt: timestamp("published_at", { withTimezone: true }),
    doi: text("doi"),
    isbn: text("isbn"),
    printStatus: text("print_status"),
    teiUrl: text("tei_url"),
    textUrl: text("text_url"),
    pdfUrl: text("pdf_url"),
  },
  (t) => [uniqueIndex("releases_text_version").on(t.textId, t.version)],
);

export const segments = pgTable(
  "segments",
  {
    id: serial("id").primaryKey(),
    textId: integer("text_id").notNull().references(() => texts.id),
    key: text("key").notNull(),
    kind: segmentKind("kind").notNull(),
    ordinal: integer("ordinal").notNull(),
    divisionId: integer("division_id").references(() => textDivisions.id),
    parentKey: text("parent_key"),
    /** Printed sūtra or verse number. */
    number: integer("number"),
  },
  (t) => [uniqueIndex("segments_text_key").on(t.textId, t.key)],
);

export const segmentRevisions = pgTable("segment_revisions", {
  id: serial("id").primaryKey(),
  segmentId: integer("segment_id").notNull().references(() => segments.id),
  /** IAST with compounds divided, as in the manuscript. */
  iast: text("iast"),
  devanagari: text("devanagari"),
  devanagariStatus: devanagariStatus("devanagari_status").notNull().default("unproofed"),
  /** Rich text: paragraphs of runs ({t, em?}) and note anchors. */
  translation: jsonb("translation"),
  /** Kṣemarāja's commentary in English, as an array of paragraph rich text. */
  commentaryEn: jsonb("commentary_en"),
  /** The editor's reading (collapsed by default in the reader). */
  readingEn: jsonb("reading_en"),
  readingCredit: text("reading_credit"),
  loci: text("loci"),
  editorId: integer("editor_id").references(() => people.id),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Which revisions make up a release: the frozen snapshot. */
export const releaseRevisions = pgTable(
  "release_revisions",
  {
    releaseId: integer("release_id").notNull().references(() => releases.id),
    revisionId: integer("revision_id").notNull().references(() => segmentRevisions.id),
  },
  (t) => [primaryKey({ columns: [t.releaseId, t.revisionId] })],
);

/* ── Sanskrit and its apparatus ──────────────────────────────────────── */

export const sanskritBlocks = pgTable("sanskrit_blocks", {
  id: serial("id").primaryKey(),
  revisionId: integer("revision_id").notNull().references(() => segmentRevisions.id),
  sourceId: integer("source_id").notNull().references(() => sources.id),
  role: sanskritRole("role").notNull(),
  text: text("text").notNull(),
  /** 1911 page breaks as [{n, offset}]. */
  pages: jsonb("pages").notNull().default([]),
  /** Offsets of […] transcription gaps. */
  gaps: jsonb("gaps").notNull().default([]),
});

export const apparatusEntries = pgTable("apparatus_entries", {
  id: serial("id").primaryKey(),
  blockId: integer("block_id").notNull().references(() => sanskritBlocks.id),
  ordinal: integer("ordinal").notNull(),
  anchor: integer("anchor").notNull(),
  kind: noteKind("kind").notNull(),
  /** [{sigla: ["k","kh"] | null, text}] */
  groups: jsonb("groups").notNull(),
  raw: text("raw").notNull(),
});

/** Corrections the importer or an editor applied to a source, kept on record. */
export const sourceCorrections = pgTable("source_corrections", {
  id: serial("id").primaryKey(),
  sourceId: integer("source_id").notNull().references(() => sources.id),
  segmentKey: text("segment_key").notNull(),
  kind: text("kind").notNull(),
  fromText: text("from_text").notNull(),
  toText: text("to_text").notNull(),
  note: text("note").notNull(),
});

/* ── Editorial and margin notes (used from Phase 2) ──────────────────── */

export const notes = pgTable("notes", {
  id: serial("id").primaryKey(),
  revisionId: integer("revision_id").notNull().references(() => segmentRevisions.id),
  number: integer("number").notNull(),
  anchor: jsonb("anchor"),
  body: jsonb("body").notNull(),
  authorId: integer("author_id").references(() => people.id),
  creditLine: text("credit_line"),
  addedInVersion: text("added_in_version"),
});

export const renderings = pgTable("renderings", {
  id: serial("id").primaryKey(),
  segmentId: integer("segment_id").notNull().references(() => segments.id),
  span: jsonb("span"),
  body: text("body").notNull(),
  status: renderingStatus("status").notNull().default("under_review"),
  proposerId: integer("proposer_id").references(() => people.id),
  version: text("version"),
});

/* ── People, roles, settings ─────────────────────────────────────────── */

export const userRoles = pgTable(
  "user_roles",
  {
    personId: integer("person_id").notNull().references(() => people.id),
    role: roleName("role").notNull(),
    /** Set for general_editor, which is per text. */
    textId: integer("text_id").references(() => texts.id),
  },
  (t) => [uniqueIndex("user_roles_unique").on(t.personId, t.role, t.textId)],
);

export const settings = pgTable("settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
});

export const waitlistSignups = pgTable("waitlist_signups", {
  id: serial("id").primaryKey(),
  email: text("email").notNull(),
  page: text("page").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** Who has the study layer. Keyed by email so a grant can exist before the person signs up. */
export const memberships = pgTable(
  "memberships",
  {
    id: serial("id").primaryKey(),
    email: text("email").notNull(),
    /** founding | member | reduced | teacher | gift | editor | comp */
    plan: text("plan").notNull(),
    isFounding: boolean("is_founding").notNull().default(false),
    /** The merchant of record's customer id, once payments exist. */
    providerCustomerId: text("provider_customer_id"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull().defaultNow(),
    /** Null means no end date. */
    endsAt: timestamp("ends_at", { withTimezone: true }),
    cancelReason: text("cancel_reason"),
  },
  (t) => [uniqueIndex("memberships_email_unique").on(t.email)],
);

/** Where a signed-in reader left off in each text: one row per person per text. */
export const readingProgress = pgTable(
  "reading_progress",
  {
    id: serial("id").primaryKey(),
    userId: text("user_id").notNull(),
    textSlug: text("text_slug").notNull(),
    pageKey: text("page_key").notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("reading_progress_unique").on(t.userId, t.textSlug)],
);

/** A manuscript an editor has uploaded, with the report of what the importer found. */
export const textDrafts = pgTable("text_drafts", {
  id: serial("id").primaryKey(),
  textSlug: text("text_slug").notNull(),
  title: text("title").notNull(),
  unit: text("unit").notNull(),
  markdown: text("markdown").notNull(),
  report: jsonb("report").notNull(),
  createdBy: text("created_by").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A text published from an upload: its parsed form and version. The standard reader serves it at /t/<slug>. */
export const publishedTexts = pgTable("published_texts", {
  textSlug: text("text_slug").primaryKey(),
  title: text("title").notNull(),
  unit: text("unit").notNull(),
  version: text("version").notNull(),
  std: jsonb("std").notNull(),
  draftId: integer("draft_id"),
  publishedBy: text("published_by").notNull(),
  publishedAt: timestamp("published_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Members' study tools: anthologies, bibliographies, "Your documents" ───────────
 * The design is in docs/study-tools/design. A person is a Neon Auth user id, as in reading_progress.
 * A passage is addressed as text slug + page key (the keys of the standard layout), never by a number of its own,
 * and each stored passage carries the version label it was chosen from. */

export const bibKind = pgEnum("bib_kind", ["annotated", "research"]);
export const docTool = pgEnum("doc_tool", ["anthology", "annotated", "research"]);
export const matchedBy = pgEnum("matched_by", ["word", "theme", "machine", "manual"]);
export const entryMatch = pgEnum("entry_match", ["verified", "subject", "visarga", "manual"]);

/** The editors' short list of themes: a word list and the passages tagged with it. */
export const themes = pgTable("themes", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  words: jsonb("words").notNull().default([]),
});

export const themeTags = pgTable(
  "theme_tags",
  {
    id: serial("id").primaryKey(),
    themeId: integer("theme_id").notNull().references(() => themes.id, { onDelete: "cascade" }),
    textSlug: text("text_slug").notNull(),
    pageKey: text("page_key").notNull(),
    taggedBy: text("tagged_by").notNull(),
    taggedAt: timestamp("tagged_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("theme_tags_unique").on(t.themeId, t.textSlug, t.pageKey)],
);

export const anthologies = pgTable("anthologies", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  title: text("title").notNull(),
  intro: text("intro").notNull().default(""),
  query: text("query").notNull().default(""),
  /** "words" (a word and its forms) or "theme" (also the passages tagged with the theme). */
  mode: text("mode").notNull().default("words"),
  options: jsonb("options").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  /** Set when the member deletes it; it is purged after 30 days and can be restored until then. */
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const anthologyItems = pgTable("anthology_items", {
  id: serial("id").primaryKey(),
  anthologyId: integer("anthology_id").notNull().references(() => anthologies.id, { onDelete: "cascade" }),
  textSlug: text("text_slug").notNull(),
  pageKey: text("page_key").notNull(),
  /** The version label of the text when the passage was chosen ("v0.1"). */
  version: text("version").notNull(),
  ordinal: integer("ordinal").notNull().default(0),
  heading: text("heading"),
  note: text("note"),
  matchedBy: matchedBy("matched_by").notNull().default("word"),
});

/** The catalogue of editions, translations and studies (not the licences of a text's Sanskrit: that is `sources`). */
export const bibSources = pgTable("bib_sources", {
  id: serial("id").primaryKey(),
  kind: text("kind").notNull(),
  csl: jsonb("csl").notNull(),
  doi: text("doi"),
  isbn: text("isbn"),
  openalexId: text("openalex_id"),
  verifiedAt: timestamp("verified_at", { withTimezone: true }),
  /** Where the record came from: crossref, openalex, openlibrary, editors or the member's own entry. */
  recordSource: text("record_source").notNull(),
  /** The Visarga texts or passages it bears on: [{slug, key?}]. */
  bearsOn: jsonb("bears_on").notNull().default([]),
});

export const bibliographies = pgTable("bibliographies", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  kind: bibKind("kind").notNull(),
  title: text("title").notNull(),
  intro: text("intro").notNull().default(""),
  style: text("style").notNull().default("chicago"),
  arrangement: text("arrangement").notNull().default("kind"),
  options: jsonb("options").notNull().default({}),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
  deletedAt: timestamp("deleted_at", { withTimezone: true }),
});

export const bibliographyEntries = pgTable("bibliography_entries", {
  id: serial("id").primaryKey(),
  bibliographyId: integer("bibliography_id").notNull().references(() => bibliographies.id, { onDelete: "cascade" }),
  sourceId: integer("source_id").references(() => bibSources.id),
  annotation: text("annotation").notNull().default(""),
  ordinal: integer("ordinal").notNull().default(0),
  tags: jsonb("tags").notNull().default([]),
  /** Passages of Visarga texts the entry bears on: [{slug, key}]. */
  linkedKeys: jsonb("linked_keys").notNull().default([]),
  included: boolean("included").notNull().default(true),
  why: text("why"),
  matchedBy: entryMatch("matched_by").notNull().default("manual"),
});

/** A research bibliography is stored by its normalised theme and filters, so the next member who asks the same gets it at once. */
export const researchQueries = pgTable(
  "research_queries",
  {
    id: serial("id").primaryKey(),
    theme: text("theme").notNull(),
    filters: jsonb("filters").notNull().default({}),
    snapshot: jsonb("snapshot").notNull(),
    leftOut: jsonb("left_out").notNull().default([]),
    madeAt: timestamp("made_at", { withTimezone: true }).notNull().defaultNow(),
    preparedByEditor: boolean("prepared_by_editor").notNull().default(false),
  },
  (t) => [uniqueIndex("research_queries_theme_filters").on(t.theme, t.filters)],
);

/** Every file made, for every tool, so an earlier version can be downloaded again. */
export const documents = pgTable("documents", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  tool: docTool("tool").notNull(),
  itemId: integer("item_id").notNull(),
  format: text("format").notNull(),
  /** Where the file is kept (a blob URL or key). */
  file: text("file").notNull(),
  /** {slug: version label} of every text cited. */
  versionsCited: jsonb("versions_cited").notNull().default({}),
  madeAt: timestamp("made_at", { withTimezone: true }).notNull().defaultNow(),
});

/* ── Visarga Editions: the manuscript catalogue (Finder, Phase 1) ──────── */

export const accessTier = pgEnum("access_tier", ["open", "images_on_request", "restricted", "closed"]);
export const correctionStatus = pgEnum("correction_status", ["new", "accepted", "declined"]);

/** A Sanskrit work as the Pandit catalogue knows it. */
export const edWorks = pgTable("ed_works", {
  id: serial("id").primaryKey(),
  /** The Pandit work ID when the work has been matched to one; null until then. */
  panditId: text("pandit_id").unique(),
  title: text("title").notNull(),
  commentaryOn: text("commentary_on"),
  author: text("author"),
  genre: text("genre"),
  /** Plain-letter spellings (see fold in search.ts) of the title and every known alternative, for matching. */
  folded: jsonb("folded").notNull().default([]),
  sample: boolean("sample").notNull().default(false),
});

export const edWorkTitles = pgTable("ed_work_titles", {
  id: serial("id").primaryKey(),
  workId: integer("work_id").notNull().references(() => edWorks.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  folded: text("folded").notNull(),
});

export const edWorkRelations = pgTable("ed_work_relations", {
  id: serial("id").primaryKey(),
  workId: integer("work_id").notNull().references(() => edWorks.id, { onDelete: "cascade" }),
  relatedId: integer("related_id").notNull().references(() => edWorks.id, { onDelete: "cascade" }),
  note: text("note").notNull().default("on the same root text"),
});

export const edRepositories = pgTable("ed_repositories", {
  id: serial("id").primaryKey(),
  slug: text("slug").notNull().unique(),
  name: text("name").notNull(),
  place: text("place"),
  iiif: boolean("iiif").notNull().default(false),
  tier: accessTier("tier").notNull().default("open"),
  url: text("url"),
  /** From the registry Sheet: 1 is first to integrate. */
  priority: integer("priority"),
  relevance: text("relevance"),
  kind: text("kind"),
  holdings: text("holdings"),
  online: text("online"),
  access: text("access"),
  machineAccess: text("machine_access"),
  notes: text("notes"),
  status: text("status"),
});

export const edWitnesses = pgTable("ed_witnesses", {
  id: serial("id").primaryKey(),
  workId: integer("work_id").notNull().references(() => edWorks.id, { onDelete: "cascade" }),
  repositoryId: integer("repository_id").notNull().references(() => edRepositories.id),
  shelfmark: text("shelfmark").notNull(),
  script: text("script"),
  material: text("material"),
  dateText: text("date_text"),
  dateFrom: integer("date_from"),
  dateTo: integer("date_to"),
  folios: integer("folios"),
  size: text("size"),
  /** The holding library's IIIF manifest. Images are shown from there and never copied. */
  manifestUrl: text("manifest_url"),
  /** For libraries without a manifest: the leaves as the library serves them ({label, image, thumb}). Addresses only; no images are kept. */
  leaves: jsonb("leaves"),
  rights: text("rights"),
  provenanceNote: text("provenance_note"),
  tier: accessTier("tier").notNull().default("open"),
  sample: boolean("sample").notNull().default(false),
}, (t) => [uniqueIndex("ed_witnesses_shelfmark").on(t.repositoryId, t.shelfmark)]);

/** Where a fact came from: the catalogue and its page. */
export const edWitnessSources = pgTable("ed_witness_sources", {
  id: serial("id").primaryKey(),
  witnessId: integer("witness_id").notNull().references(() => edWitnesses.id, { onDelete: "cascade" }),
  catalogue: text("catalogue").notNull(),
  page: text("page"),
  url: text("url"),
});

export const edCorrections = pgTable("ed_corrections", {
  id: serial("id").primaryKey(),
  witnessId: integer("witness_id").notNull().references(() => edWitnesses.id, { onDelete: "cascade" }),
  userId: text("user_id"),
  message: text("message").notNull(),
  status: correctionStatus("status").notNull().default("new"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

/** A member's edition project in the Workbench: a set of witnesses of one work, each with a siglum. */
export const edProjects = pgTable("ed_projects", {
  id: serial("id").primaryKey(),
  ownerId: text("owner_id").notNull(),
  title: text("title").notNull(),
  workId: integer("work_id").references(() => edWorks.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const edProjectWitnesses = pgTable("ed_project_witnesses", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => edProjects.id, { onDelete: "cascade" }),
  witnessId: integer("witness_id").notNull().references(() => edWitnesses.id, { onDelete: "cascade" }),
  siglum: text("siglum").notNull(),
  position: integer("position").notNull().default(0),
  /** True once the person has marked the transcription as checked. */
  reviewed: boolean("reviewed").notNull().default(false),
}, (t) => [uniqueIndex("ed_pw_witness").on(t.projectId, t.witnessId), uniqueIndex("ed_pw_siglum").on(t.projectId, t.siglum)]);

/** One line of a diplomatic transcription, typed by the person. The scribe's spellings are kept as written. */
export const edTranscriptionLines = pgTable("ed_transcription_lines", {
  id: serial("id").primaryKey(),
  projectWitnessId: integer("project_witness_id").notNull().references(() => edProjectWitnesses.id, { onDelete: "cascade" }),
  n: integer("n").notNull(),
  text: text("text").notNull().default(""),
}, (t) => [uniqueIndex("ed_lines_n").on(t.projectWitnessId, t.n)]);

/** The reading a person chose at a place where the witnesses differ. Keyed by the base witness and word position of the collation, with the base word kept so a changed collation can be noticed. */
export const edReadings = pgTable("ed_readings", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => edProjects.id, { onDelete: "cascade" }),
  base: text("base").notNull(),
  position: integer("position").notNull(),
  baseWord: text("base_word").notNull().default(""),
  chosen: text("chosen").notNull(),
  note: text("note").notNull().default(""),
}, (t) => [uniqueIndex("ed_readings_locus").on(t.projectId, t.base, t.position)]);

/** A group in a person's stemma: witnesses (by project-witness id) they judge to descend from a common ancestor, optionally inside a larger group. */
export const edStemmaGroups = pgTable("ed_stemma_groups", {
  id: serial("id").primaryKey(),
  projectId: integer("project_id").notNull().references(() => edProjects.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  parentId: integer("parent_id"),
  members: jsonb("members").notNull().default([]),
  /** accepted: the person's settled view; proposed: a working hypothesis; unsettled: relation not decided. */
  state: text("state").notNull().default("proposed"),
});

/** A learner's own record of finished School modules. Progress is never inferred from the module number. */
export const schoolProgress = pgTable("school_progress", {
  userId: text("user_id").notNull(),
  course: text("course").notNull(),
  module: integer("module").notNull(),
  doneAt: timestamp("done_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [primaryKey({ columns: [t.userId, t.course, t.module] })]);
