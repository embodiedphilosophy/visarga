CREATE TABLE "ed_readings" (
	"id" serial PRIMARY KEY NOT NULL,
	"project_id" integer NOT NULL,
	"base" text NOT NULL,
	"position" integer NOT NULL,
	"base_word" text DEFAULT '' NOT NULL,
	"chosen" text NOT NULL,
	"note" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ed_readings" ADD CONSTRAINT "ed_readings_project_id_ed_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."ed_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "ed_readings_locus" ON "ed_readings" USING btree ("project_id","base","position");