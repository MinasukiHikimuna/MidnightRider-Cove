-- The Segments list orders extension-owned segments by creation time, then by
-- video and start. Without an index in that order PostgreSQL reads and sorts
-- every owned segment to show one page. This matches the owned side of the list
-- (native_segment_id IS NULL). Read forwards or backwards it gives the time and
-- video in order, so only the few segments that share both are sorted by start;
-- the start always sorts ascending, so it is in index order one way only. Native
-- segments already have Cove's (HostType, CreatedAt, Id) index.
--
-- The Updated sort is deliberately not indexed the same way: nearly every change
-- to an item moves updated_at, and an index on it would stop PostgreSQL from
-- updating those rows in place, which costs every write for one optional sort.
CREATE INDEX IF NOT EXISTS "IX_segment_studio_items_owned_created"
    ON segment_studio_items USING btree (created_at, video_id, start_sec, id)
    WHERE native_segment_id IS NULL;
