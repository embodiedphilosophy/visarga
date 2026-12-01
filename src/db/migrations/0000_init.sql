CREATE TYPE "public"."devanagari_status" AS ENUM('unproofed', 'proofed');--> statement-breakpoint
CREATE TYPE "public"."door_level" AS ENUM('open_door', 'some_sanskrit', 'deep_water');--> statement-breakpoint
CREATE TYPE "public"."apparatus_kind" AS ENUM('variant', 'ksts', 'gap-tail');--> statement-breakpoint
CREATE TYPE "public"."rendering_status" AS ENUM('in_text', 'on_record', 'under_review', 'declined');--> statement-breakpoint
CREATE TYPE "public"."role_name" AS ENUM('admin', 'general_editor', 'editor', 'member');--> statement-breakpoint
CREATE TYPE "public"."sanskrit_role" AS ENUM('verse', 'introduction', 'commentary');--> statement-breakpoint
CREATE TYPE "public"."segment_kind" AS ENUM('opening', 'mangala', 'intro', 'root', 'commentary', 'colophon');--> statement-breakpoint
CREATE TYPE "public"."tier" AS ENUM('launch', 'in_progress', 'P1', 'P2', 'P3');--> statement-breakpoint
CREATE TABLE "apparatus_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"block_id" integer NOT NULL,
	"ordinal" integer NOT NULL,
	"anchor" integer NOT NULL,
	"kind" "apparatus_kind" NOT NULL,
	"groups" jsonb NOT NULL,
	"raw" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collection_sections" (
	"id" serial PRIMARY KEY NOT NULL,
	"collection_id" integer NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "collections" (
	"id" serial PRIMARY KEY NOT NULL,
	"number" integer NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"cloth_colour" text DEFAULT '' NOT NULL,
	"sort" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "collections_number_unique" UNIQUE("number"),
	CONSTRAINT "collections_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "notes" (
	"id" serial PRIMARY KEY NOT NULL,
	"revision_id" integer NOT NULL,
	"number" integer NOT NULL,
	"anchor" jsonb,
	"body" jsonb NOT NULL,
	"author_id" integer,
	"credit_line" text,
	"added_in_version" text
);
--> statement-breakpoint
CREATE TABLE "people" (
	"id" serial PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text,
	"affiliation" text,
	"position" text,
	"orcid" text,
	"credit_name" text,
	"initials" text,
	"initials_colour" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "people_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "release_revisions" (
	"release_id" integer NOT NULL,
	"revision_id" integer NOT NULL,
	CONSTRAINT "release_revisions_release_id_revision_id_pk" PRIMARY KEY("release_id","revision_id")
);
--> statement-breakpoint
CREATE TABLE "releases" (
	"id" serial PRIMARY KEY NOT NULL,
	"text_id" integer NOT NULL,
	"version" text NOT NULL,
	"is_edition" boolean DEFAULT false NOT NULL,
	"changelog" text DEFAULT '' NOT NULL,
	"published_at" timestamp with time zone,
	"doi" text,
	"isbn" text,
	"print_status" text,
	"tei_url" text,
	"text_url" text,
	"pdf_url" text
);
--> statement-breakpoint
CREATE TABLE "renderings" (
	"id" serial PRIMARY KEY NOT NULL,
	"segment_id" integer NOT NULL,
	"span" jsonb,
	"body" text NOT NULL,
	"status" "rendering_status" DEFAULT 'under_review' NOT NULL,
	"proposer_id" integer,
	"version" text
);
--> statement-breakpoint
CREATE TABLE "sanskrit_blocks" (
	"id" serial PRIMARY KEY NOT NULL,
	"revision_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"role" "sanskrit_role" NOT NULL,
	"text" text NOT NULL,
	"pages" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"gaps" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "segment_revisions" (
	"id" serial PRIMARY KEY NOT NULL,
	"segment_id" integer NOT NULL,
	"iast" text,
	"devanagari" text,
	"devanagari_status" "devanagari_status" DEFAULT 'unproofed' NOT NULL,
	"translation" jsonb,
	"commentary_en" jsonb,
	"reading_en" jsonb,
	"reading_credit" text,
	"loci" text,
	"editor_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "segments" (
	"id" serial PRIMARY KEY NOT NULL,
	"text_id" integer NOT NULL,
	"key" text NOT NULL,
	"kind" "segment_kind" NOT NULL,
	"ordinal" integer NOT NULL,
	"division_id" integer,
	"parent_key" text,
	"number" integer
);
--> statement-breakpoint
CREATE TABLE "settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "source_corrections" (
	"id" serial PRIMARY KEY NOT NULL,
	"source_id" integer NOT NULL,
	"segment_key" text NOT NULL,
	"kind" text NOT NULL,
	"from_text" text NOT NULL,
	"to_text" text NOT NULL,
	"note" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"based_on" text,
	"credit" text,
	"licence_name" text NOT NULL,
	"licence_url" text,
	"commercial_cleared" boolean DEFAULT false NOT NULL,
	"notice" text,
	CONSTRAINT "sources_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "text_divisions" (
	"id" serial PRIMARY KEY NOT NULL,
	"text_id" integer NOT NULL,
	"key" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"ordinal" integer NOT NULL
);
--> statement-breakpoint
CREATE TABLE "text_sources" (
	"text_id" integer NOT NULL,
	"source_id" integer NOT NULL,
	"role" text NOT NULL,
	CONSTRAINT "text_sources_text_id_source_id_role_pk" PRIMARY KEY("text_id","source_id","role")
);
--> statement-breakpoint
CREATE TABLE "texts" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"collection_id" integer NOT NULL,
	"section_id" integer,
	"sort" integer DEFAULT 0 NOT NULL,
	"title_iast" text NOT NULL,
	"devanagari_title" text DEFAULT '' NOT NULL,
	"english_title" text,
	"author" text DEFAULT '' NOT NULL,
	"date_text" text,
	"place" text,
	"kind" text,
	"commentary_on_id" integer,
	"approx_units" text,
	"tier" "tier",
	"wave" integer,
	"door_level" "door_level",
	"general_editor_id" integer,
	"featured" boolean DEFAULT false NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"verify_note" text,
	"source_edition" text,
	"etext" text,
	CONSTRAINT "texts_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "user_roles" (
	"person_id" integer NOT NULL,
	"role" "role_name" NOT NULL,
	"text_id" integer
);
--> statement-breakpoint
CREATE TABLE "waitlist_signups" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"page" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "apparatus_entries" ADD CONSTRAINT "apparatus_entries_block_id_sanskrit_blocks_id_fk" FOREIGN KEY ("block_id") REFERENCES "public"."sanskrit_blocks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "collection_sections" ADD CONSTRAINT "collection_sections_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."collections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_revision_id_segment_revisions_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."segment_revisions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "notes" ADD CONSTRAINT "notes_author_id_people_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "release_revisions" ADD CONSTRAINT "release_revisions_release_id_releases_id_fk" FOREIGN KEY ("release_id") REFERENCES "public"."releases"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "release_revisions" ADD CONSTRAINT "release_revisions_revision_id_segment_revisions_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."segment_revisions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "releases" ADD CONSTRAINT "releases_text_id_texts_id_fk" FOREIGN KEY ("text_id") REFERENCES "public"."texts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "renderings" ADD CONSTRAINT "renderings_segment_id_segments_id_fk" FOREIGN KEY ("segment_id") REFERENCES "public"."segments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "renderings" ADD CONSTRAINT "renderings_proposer_id_people_id_fk" FOREIGN KEY ("proposer_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sanskrit_blocks" ADD CONSTRAINT "sanskrit_blocks_revision_id_segment_revisions_id_fk" FOREIGN KEY ("revision_id") REFERENCES "public"."segment_revisions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "sanskrit_blocks" ADD CONSTRAINT "sanskrit_blocks_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "segment_revisions" ADD CONSTRAINT "segment_revisions_segment_id_segments_id_fk" FOREIGN KEY ("segment_id") REFERENCES "public"."segments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "segment_revisions" ADD CONSTRAINT "segment_revisions_editor_id_people_id_fk" FOREIGN KEY ("editor_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "segments" ADD CONSTRAINT "segments_text_id_texts_id_fk" FOREIGN KEY ("text_id") REFERENCES "public"."texts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "segments" ADD CONSTRAINT "segments_division_id_text_divisions_id_fk" FOREIGN KEY ("division_id") REFERENCES "public"."text_divisions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "source_corrections" ADD CONSTRAINT "source_corrections_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "text_divisions" ADD CONSTRAINT "text_divisions_text_id_texts_id_fk" FOREIGN KEY ("text_id") REFERENCES "public"."texts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "text_sources" ADD CONSTRAINT "text_sources_text_id_texts_id_fk" FOREIGN KEY ("text_id") REFERENCES "public"."texts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "text_sources" ADD CONSTRAINT "text_sources_source_id_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "texts" ADD CONSTRAINT "texts_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."collections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "texts" ADD CONSTRAINT "texts_section_id_collection_sections_id_fk" FOREIGN KEY ("section_id") REFERENCES "public"."collection_sections"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "texts" ADD CONSTRAINT "texts_general_editor_id_people_id_fk" FOREIGN KEY ("general_editor_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_person_id_people_id_fk" FOREIGN KEY ("person_id") REFERENCES "public"."people"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "user_roles" ADD CONSTRAINT "user_roles_text_id_texts_id_fk" FOREIGN KEY ("text_id") REFERENCES "public"."texts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "collection_sections_slug" ON "collection_sections" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "releases_text_version" ON "releases" USING btree ("text_id","version");--> statement-breakpoint
CREATE UNIQUE INDEX "segments_text_key" ON "segments" USING btree ("text_id","key");--> statement-breakpoint
CREATE UNIQUE INDEX "user_roles_unique" ON "user_roles" USING btree ("person_id","role","text_id");