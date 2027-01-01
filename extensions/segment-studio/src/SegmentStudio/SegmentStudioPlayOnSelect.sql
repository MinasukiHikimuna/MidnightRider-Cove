-- Each user chooses in Segment Studio's settings whether selecting a segment in
-- the editor plays it. It stays off until the user turns it on, so users who
-- select segments while a video plays keep today's behaviour.
ALTER TABLE segment_studio_user_preferences
    ADD COLUMN IF NOT EXISTS play_on_select boolean NOT NULL DEFAULT false;
