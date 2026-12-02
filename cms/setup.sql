-- ══════════════════════════════════════════════════════════
--  LCGG CMS + Team Portal — Complete Database Setup
--  Run this ONCE in Bluehost phpMyAdmin
-- ══════════════════════════════════════════════════════════

-- ── CMS TABLES ────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS `lcgg_articles` (
  `id`          VARCHAR(36)   NOT NULL PRIMARY KEY,
  `title`       VARCHAR(500)  NOT NULL,
  `category`    VARCHAR(100)  NOT NULL,
  `summary`     TEXT          NOT NULL,
  `publication_type` VARCHAR(24) NOT NULL DEFAULT 'recent_upload',
  `pub_date`    VARCHAR(100)  NOT NULL,
  `file_name`   VARCHAR(500)  DEFAULT NULL,
  `file_path`   VARCHAR(500)  DEFAULT NULL,
  `file_size`   BIGINT        DEFAULT 0,
  `file_type`   VARCHAR(100)  DEFAULT NULL,
  `published`   TINYINT(1)    DEFAULT 1,
  `created_at`  DATETIME      DEFAULT CURRENT_TIMESTAMP,
  `updated_at`  DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_published` (`published`),
  INDEX `idx_category`  (`category`),
  INDEX `idx_created`   (`created_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lcgg_admins` (
  `id`         INT          NOT NULL AUTO_INCREMENT PRIMARY KEY,
  `username`   VARCHAR(100) NOT NULL UNIQUE,
  `pw_hash`    VARCHAR(255) NOT NULL,
  `created_at` DATETIME     DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `lcgg_sessions` (
  `token`      VARCHAR(128) NOT NULL PRIMARY KEY,
  `admin_id`   INT          NOT NULL,
  `expires_at` DATETIME     NOT NULL,
  `created_at` DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Default admin account. Change the password after signing in.
UPDATE `lcgg_admins`
SET `username` = 'Gaurav-Gupta_Admin',
    `pw_hash` = 'da8c66fd9a6c2edab0005f8269a009fd09bded63ae98b6923f5dfdb7d5411f08'
WHERE `username` IN ('admin', 'lcgg_site_admin', 'Gaurav-Gupta_Admin');

INSERT IGNORE INTO `lcgg_admins` (`username`, `pw_hash`)
VALUES ('Gaurav-Gupta_Admin', 'da8c66fd9a6c2edab0005f8269a009fd09bded63ae98b6923f5dfdb7d5411f08');

DELETE FROM `lcgg_sessions`
WHERE `admin_id` IN (SELECT `id` FROM `lcgg_admins` WHERE `username` = 'Gaurav-Gupta_Admin');

-- ── TEAM PORTAL TABLES ────────────────────────────────────

-- Clients / matters
CREATE TABLE IF NOT EXISTS `lcgg_clients` (
  `id`          VARCHAR(36)   NOT NULL PRIMARY KEY,
  `name`        VARCHAR(300)  NOT NULL,
  `matter`      VARCHAR(300)  DEFAULT NULL,
  `gstin`       VARCHAR(20)   DEFAULT NULL,
  `contact`     VARCHAR(200)  DEFAULT NULL,
  `active`      TINYINT(1)    DEFAULT 1,
  `created_at`  DATETIME      DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_active` (`active`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Team members
CREATE TABLE IF NOT EXISTS `lcgg_team` (
  `id`          VARCHAR(36)   NOT NULL PRIMARY KEY,
  `name`        VARCHAR(200)  NOT NULL,
  `email`       VARCHAR(200)  NOT NULL UNIQUE,
  `designation` VARCHAR(200)  DEFAULT NULL,
  `pw_hash`     VARCHAR(255)  NOT NULL,
  `active`      TINYINT(1)    DEFAULT 1,
  `created_at`  DATETIME      DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Team sessions
CREATE TABLE IF NOT EXISTS `lcgg_team_sessions` (
  `token`      VARCHAR(128) NOT NULL PRIMARY KEY,
  `member_id`  VARCHAR(36)  NOT NULL,
  `expires_at` DATETIME     NOT NULL,
  `created_at` DATETIME     DEFAULT CURRENT_TIMESTAMP,
  INDEX `idx_expires` (`expires_at`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Timesheets
CREATE TABLE IF NOT EXISTS `lcgg_timesheets` (
  `id`            VARCHAR(36)   NOT NULL PRIMARY KEY,
  `member_id`     VARCHAR(36)   NOT NULL,
  `client_id`     VARCHAR(36)   DEFAULT NULL,
  `client_name`   VARCHAR(300)  NOT NULL,
  `work_date`     DATE          NOT NULL,
  `hours`         DECIMAL(5,2)  NOT NULL DEFAULT 0,
  `work_type`     VARCHAR(200)  NOT NULL,
  `description`   TEXT          DEFAULT NULL,
  `is_billable`   TINYINT(1)    DEFAULT 1,
  `created_at`    DATETIME      DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    DATETIME      DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_member`  (`member_id`),
  INDEX `idx_client`  (`client_id`),
  INDEX `idx_date`    (`work_date`),
  INDEX `idx_billable`(`is_billable`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Expenses
CREATE TABLE IF NOT EXISTS `lcgg_expenses` (
  `id`            VARCHAR(36)    NOT NULL PRIMARY KEY,
  `member_id`     VARCHAR(36)    NOT NULL,
  `client_id`     VARCHAR(36)    DEFAULT NULL,
  `client_name`   VARCHAR(300)   NOT NULL,
  `expense_date`  DATE           NOT NULL,
  `category`      VARCHAR(200)   NOT NULL,
  `description`   TEXT           DEFAULT NULL,
  `amount`        DECIMAL(12,2)  NOT NULL DEFAULT 0,
  `currency`      VARCHAR(5)     DEFAULT 'INR',
  `is_billable`   TINYINT(1)     DEFAULT 1,
  `receipt_path`  VARCHAR(500)   DEFAULT NULL,
  `receipt_name`  VARCHAR(500)   DEFAULT NULL,
  `status`        VARCHAR(20)    DEFAULT 'pending',
  `admin_note`    TEXT           DEFAULT NULL,
  `created_at`    DATETIME       DEFAULT CURRENT_TIMESTAMP,
  `updated_at`    DATETIME       DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_member`  (`member_id`),
  INDEX `idx_client`  (`client_id`),
  INDEX `idx_date`    (`expense_date`),
  INDEX `idx_status`  (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
