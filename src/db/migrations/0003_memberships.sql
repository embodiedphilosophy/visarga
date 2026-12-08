CREATE TABLE "memberships" (
	"id" serial PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"plan" text NOT NULL,
	"is_founding" boolean DEFAULT false NOT NULL,
	"provider_customer_id" text,
	"starts_at" timestamp with time zone DEFAULT now() NOT NULL,
	"ends_at" timestamp with time zone,
	"cancel_reason" text
);
--> statement-breakpoint
CREATE UNIQUE INDEX "memberships_email_unique" ON "memberships" USING btree ("email");