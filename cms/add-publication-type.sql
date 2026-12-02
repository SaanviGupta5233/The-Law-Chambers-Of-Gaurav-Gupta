-- Add a destination for articles managed by the admin portal.
-- Run once on an existing CMS database. Existing articles become Recent Uploads.
ALTER TABLE `lcgg_articles`
  ADD COLUMN `publication_type` VARCHAR(24) NOT NULL DEFAULT 'recent_upload'
  AFTER `summary`;
