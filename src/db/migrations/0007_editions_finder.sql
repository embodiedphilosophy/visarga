CREATE TYPE "public"."access_tier" AS ENUM('open', 'images_on_request', 'restricted', 'closed');--> statement-breakpoint
CREATE TYPE "public"."correction_status" AS ENUM('new', 'accepted', 'declined');--> statement-breakpoint
CREATE TABLE "ed_corrections" (
	"id" serial PRIMARY KEY NOT NULL,
	"witness_id" integer NOT NULL,
	"user_id" text,
	"message" text NOT NULL,
	"status" "correction_status" DEFAULT 'new' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ed_repositories" (
	"id" serial PRIMARY KEY NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"place" text,
	"iiif" boolean DEFAULT false NOT NULL,
	"tier" "access_tier" DEFAULT 'open' NOT NULL,
	"url" text,
	CONSTRAINT "ed_repositories_slug_unique" UNIQUE("slug")
);
--> statement-breakpoint
CREATE TABLE "ed_witness_sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"witness_id" integer NOT NULL,
	"catalogue" text NOT NULL,
	"page" text,
	"url" text
);
--> statement-breakpoint
CREATE TABLE "ed_witnesses" (
	"id" serial PRIMARY KEY NOT NULL,
	"work_id" integer NOT NULL,
	"repository_id" integer NOT NULL,
	"shelfmark" text NOT NULL,
	"script" text,
	"material" text,
	"date_text" text,
	"date_from" integer,
	"date_to" integer,
	"folios" integer,
	"size" text,
	"manifest_url" text,
	"rights" text,
	"provenance_note" text,
	"tier" "access_tier" DEFAULT 'open' NOT NULL,
	"sample" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ed_work_relations" (
	"id" serial PRIMARY KEY NOT NULL,
	"work_id" integer NOT NULL,
	"related_id" integer NOT NULL,
	"note" text DEFAULT 'on the same root text' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ed_work_titles" (
	"id" serial PRIMARY KEY NOT NULL,
	"work_id" integer NOT NULL,
	"title" text NOT NULL,
	"folded" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ed_works" (
	"id" serial PRIMARY KEY NOT NULL,
	"pandit_id" text NOT NULL,
	"title" text NOT NULL,
	"commentary_on" text,
	"author" text,
	"genre" text,
	"folded" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"sample" boolean DEFAULT false NOT NULL,
	CONSTRAINT "ed_works_pandit_id_unique" UNIQUE("pandit_id")
);
--> statement-breakpoint
ALTER TABLE "ed_corrections" ADD CONSTRAINT "ed_corrections_witness_id_ed_witnesses_id_fk" FOREIGN KEY ("witness_id") REFERENCES "public"."ed_witnesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_witness_sources" ADD CONSTRAINT "ed_witness_sources_witness_id_ed_witnesses_id_fk" FOREIGN KEY ("witness_id") REFERENCES "public"."ed_witnesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_witnesses" ADD CONSTRAINT "ed_witnesses_work_id_ed_works_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."ed_works"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_witnesses" ADD CONSTRAINT "ed_witnesses_repository_id_ed_repositories_id_fk" FOREIGN KEY ("repository_id") REFERENCES "public"."ed_repositories"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_work_relations" ADD CONSTRAINT "ed_work_relations_work_id_ed_works_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."ed_works"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_work_relations" ADD CONSTRAINT "ed_work_relations_related_id_ed_works_id_fk" FOREIGN KEY ("related_id") REFERENCES "public"."ed_works"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_work_titles" ADD CONSTRAINT "ed_work_titles_work_id_ed_works_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."ed_works"("id") ON DELETE cascade ON UPDATE no action;