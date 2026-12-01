CREATE TABLE "published_texts" (
	"text_slug" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"unit" text NOT NULL,
	"version" text NOT NULL,
	"std" jsonb NOT NULL,
	"draft_id" integer,
	"published_by" text NOT NULL,
	"published_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "text_drafts" (
	"id" serial PRIMARY KEY NOT NULL,
	"text_slug" text NOT NULL,
	"title" text NOT NULL,
	"unit" text NOT NULL,
	"markdown" text NOT NULL,
	"report" jsonb NOT NULL,
	"created_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
