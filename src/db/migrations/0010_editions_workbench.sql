CREATE TABLE "ed_project_witnesses" (
	"id" serial PRIMARY KEY NOT NULL,
	"project_id" integer NOT NULL,
	"witness_id" integer NOT NULL,
	"siglum" text NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"reviewed" boolean DEFAULT false NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ed_projects" (
	"id" serial PRIMARY KEY NOT NULL,
	"owner_id" text NOT NULL,
	"title" text NOT NULL,
	"work_id" integer,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "ed_transcription_lines" (
	"id" serial PRIMARY KEY NOT NULL,
	"project_witness_id" integer NOT NULL,
	"n" integer NOT NULL,
	"text" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ed_project_witnesses" ADD CONSTRAINT "ed_project_witnesses_project_id_ed_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."ed_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_project_witnesses" ADD CONSTRAINT "ed_project_witnesses_witness_id_ed_witnesses_id_fk" FOREIGN KEY ("witness_id") REFERENCES "public"."ed_witnesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_projects" ADD CONSTRAINT "ed_projects_work_id_ed_works_id_fk" FOREIGN KEY ("work_id") REFERENCES "public"."ed_works"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "ed_transcription_lines" ADD CONSTRAINT "ed_transcription_lines_project_witness_id_ed_project_witnesses_id_fk" FOREIGN KEY ("project_witness_id") REFERENCES "public"."ed_project_witnesses"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ed_pw_witness" ON "ed_project_witnesses" USING btree ("project_id","witness_id");--> statement-breakpoint
CREATE UNIQUE INDEX "ed_pw_siglum" ON "ed_project_witnesses" USING btree ("project_id","siglum");--> statement-breakpoint
CREATE UNIQUE INDEX "ed_lines_n" ON "ed_transcription_lines" USING btree ("project_witness_id","n");