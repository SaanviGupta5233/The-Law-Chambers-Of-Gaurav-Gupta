-- Set the CMS admin credentials requested by the site owner.
-- Run once in phpMyAdmin on the database used by this CMS.
UPDATE `lcgg_admins`
SET `username` = 'Gaurav-Gupta_Admin',
    `pw_hash` = 'da8c66fd9a6c2edab0005f8269a009fd09bded63ae98b6923f5dfdb7d5411f08'
WHERE `username` IN ('admin', 'lcgg_site_admin', 'Gaurav-Gupta_Admin');

-- If the account is missing, create it.
INSERT IGNORE INTO `lcgg_admins` (`username`, `pw_hash`)
VALUES ('Gaurav-Gupta_Admin', 'da8c66fd9a6c2edab0005f8269a009fd09bded63ae98b6923f5dfdb7d5411f08');

-- Revoke existing admin sessions so the new credentials take effect immediately.
DELETE FROM `lcgg_sessions`
WHERE `admin_id` IN (SELECT `id` FROM `lcgg_admins` WHERE `username` = 'Gaurav-Gupta_Admin');
