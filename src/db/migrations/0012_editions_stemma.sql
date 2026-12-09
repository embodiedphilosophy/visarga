CREATE TABLE "ed_stemma_groups" (
	"id" serial PRIMARY KEY NOT NULL,
	"project_id" integer NOT NULL,
	"name" text NOT NULL,
	"parent_id" integer,
	"members" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"state" text DEFAULT 'proposed' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "ed_stemma_groups" ADD CONSTRAINT "ed_stemma_groups_project_id_ed_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."ed_projects"("id") ON DELETE cascade ON UPDATE no action;