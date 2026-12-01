-- Releases are immutable once published. Fixes go into the next version.
CREATE OR REPLACE FUNCTION visarga_block_published_release_change() RETURNS trigger AS $$
BEGIN
  IF TG_TABLE_NAME = 'releases' THEN
    IF OLD.published_at IS NOT NULL THEN
      RAISE EXCEPTION 'Release % is published and cannot be changed or deleted', OLD.version
        USING ERRCODE = 'integrity_constraint_violation';
    END IF;
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF TG_TABLE_NAME = 'release_revisions' THEN
    IF EXISTS (SELECT 1 FROM releases r WHERE r.id = COALESCE(OLD.release_id, NEW.release_id) AND r.published_at IS NOT NULL) THEN
      RAISE EXCEPTION 'A published release cannot have its contents changed'
        USING ERRCODE = 'integrity_constraint_violation';
    END IF;
    RETURN COALESCE(NEW, OLD);
  END IF;

  IF TG_TABLE_NAME = 'segment_revisions' THEN
    IF EXISTS (
      SELECT 1 FROM release_revisions rr JOIN releases r ON r.id = rr.release_id
      WHERE rr.revision_id = OLD.id AND r.published_at IS NOT NULL
    ) THEN
      RAISE EXCEPTION 'Revision % belongs to a published release and cannot be changed or deleted', OLD.id
        USING ERRCODE = 'integrity_constraint_violation';
    END IF;
    RETURN COALESCE(NEW, OLD);
  END IF;

  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;
--> statement-breakpoint
CREATE TRIGGER releases_immutable
  BEFORE UPDATE OR DELETE ON releases
  FOR EACH ROW EXECUTE FUNCTION visarga_block_published_release_change();
--> statement-breakpoint
CREATE TRIGGER release_revisions_immutable
  BEFORE INSERT OR UPDATE OR DELETE ON release_revisions
  FOR EACH ROW EXECUTE FUNCTION visarga_block_published_release_change();
--> statement-breakpoint
CREATE TRIGGER segment_revisions_immutable
  BEFORE UPDATE OR DELETE ON segment_revisions
  FOR EACH ROW EXECUTE FUNCTION visarga_block_published_release_change();
