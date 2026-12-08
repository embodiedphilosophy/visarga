ALTER TABLE "ed_works" ALTER COLUMN "pandit_id" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "ed_witnesses" ADD COLUMN "leaves" jsonb;--> statement-breakpoint
CREATE UNIQUE INDEX "ed_witnesses_shelfmark" ON "ed_witnesses" USING btree ("repository_id","shelfmark");