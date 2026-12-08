CREATE TYPE "public"."bib_kind" AS ENUM('annotated', 'research');--> statement-breakpoint
CREATE TYPE "public"."doc_tool" AS ENUM('anthology', 'annotated', 'research');--> statement-breakpoint
CREATE TYPE "public"."entry_match" AS ENUM('verified', 'subject', 'visarga', 'manual');--> statement-breakpoint
CREATE TYPE "public"."matched_by" AS ENUM('word', 'theme', 'machine', 'manual');--> statement-breakpoint
CREATE TABLE "anthologies" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"title" text NOT NULL,
	"intro" text DEFAULT '' NOT NULL,
	"query" text DEFAULT '' NOT NULL,
	"mode" text DEFAULT 'words' NOT NULL,
	"options" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "anthology_items" (
	"id" serial PRIMARY KEY NOT NULL,
	"anthology_id" integer NOT NULL,
	"text_slug" text NOT NULL,
	"page_key" text NOT NULL,
	"version" text NOT NULL,
	"ordinal" integer DEFAULT 0 NOT NULL,
	"heading" text,
	"note" text,
	"matched_by" "matched_by" DEFAULT 'word' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bib_sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"kind" text NOT NULL,
	"csl" jsonb NOT NULL,
	"doi" text,
	"isbn" text,
	"openalex_id" text,
	"verified_at" timestamp with time zone,
	"record_source" text NOT NULL,
	"bears_on" jsonb DEFAULT '[]'::jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "bibliographies" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"kind" "bib_kind" NOT NULL,
	"title" text NOT NULL,
	"intro" text DEFAULT '' NOT NULL,
	"style" text DEFAULT 'chicago' NOT NULL,
	"arrangement" text DEFAULT 'kind' NOT NULL,
	"options" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	"deleted_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "bibliography_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"bibliography_id" integer NOT NULL,
	"source_id" integer,
	"annotation" text DEFAULT '' NOT NULL,
	"ordinal" integer DEFAULT 0 NOT NULL,
	"tags" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"linked_keys" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"included" boolean DEFAULT true NOT NULL,
	"why" text,
	"matched_by" "entry_match" DEFAULT 'manual' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "documents" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"tool" "doc_tool" NOT NULL,
	"item_id" integer NOT NULL,
	"format" text NOT NULL,
	"file" text NOT NULL,
	"versions_cited" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"made_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "research_queries" (
	"id" serial PRIMARY KEY NOT NULL,
	"theme" text NOT NULL,
	"filters" jsonb DEFAULT '{}'::jsonb NOT NULL,
	"snapshot" jsonb NOT NULL,
	"left_out" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"made_at" timestamp with time zone DEFAULT now() NOT NULL,
	"prepared_by_editor" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "theme_tags" (
	"id" serial PRIMARY KEY NOT NULL,
	"theme_id" integer NOT NULL,
	"text_slug" text NOT NULL,
	"page_key" text NOT NULL,
	"tagged_by" text NOT NULL,
	"tagged_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "themes" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"words" jsonb DEFAULT '[]'::jsonb NOT NULL,
	CONSTRAINT "themes_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
ALTER TABLE "anthology_items" ADD CONSTRAINT "anthology_items_anthology_id_anthologies_id_fk" FOREIGN KEY ("anthology_id") REFERENCES "public"."anthologies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bibliography_entries" ADD CONSTRAINT "bibliography_entries_bibliography_id_bibliographies_id_fk" FOREIGN KEY ("bibliography_id") REFERENCES "public"."bibliographies"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "bibliography_entries" ADD CONSTRAINT "bibliography_entries_source_id_bib_sources_id_fk" FOREIGN KEY ("source_id") REFERENCES "public"."bib_sources"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "theme_tags" ADD CONSTRAINT "theme_tags_theme_id_themes_id_fk" FOREIGN KEY ("theme_id") REFERENCES "public"."themes"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "research_queries_theme_filters" ON "research_queries" USING btree ("theme","filters");--> statement-breakpoint
CREATE UNIQUE INDEX "theme_tags_unique" ON "theme_tags" USING btree ("theme_id","text_slug","page_key");