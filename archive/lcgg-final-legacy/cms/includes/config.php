<?php
// ══════════════════════════════════════════════════════════
//  LCGG CMS + Team Portal — Configuration
//  EDIT THIS FILE with your Bluehost database credentials
// ══════════════════════════════════════════════════════════

// ── DATABASE ──────────────────────────────────────────────
define('DB_HOST',     'localhost');
define('DB_NAME',     'your_db_name');       // e.g. yourusername_lcgg
define('DB_USER',     'your_db_user');       // e.g. yourusername_admin
define('DB_PASS',     'your_db_password');
define('DB_CHARSET',  'utf8mb4');

// ── SECURITY ──────────────────────────────────────────────
define('AUTH_SALT',      'lcgg_salt_v1');    // Do NOT change after first setup
define('TEAM_SALT',      'lcgg_team_v1');    // Do NOT change after first setup
define('TOKEN_TTL',      28800);             // Admin session: 8 hours
define('TEAM_TOKEN_TTL', 36000);             // Team session: 10 hours

// ── UPLOADS ───────────────────────────────────────────────
define('MAX_MB',      20);
define('UPLOAD_DIR',  __DIR__ . '/../uploads');
define('UPLOAD_URL',  '');

// ── ALLOWED FILE TYPES ────────────────────────────────────
define('ALLOWED_TYPES', [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-excel',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'image/jpeg', 'image/png', 'image/gif',
]);
define('ALLOWED_EXT', ['pdf','doc','docx','xls','xlsx','ppt','pptx','jpg','jpeg','png','gif']);

// ── CORS ──────────────────────────────────────────────────
define('ALLOWED_ORIGIN', '*');

// ── FIRM SETTINGS ─────────────────────────────────────────
define('FIRM_NAME',     'Law Chambers of Gaurav Gupta');
define('WORK_HOUR_RATE', 0);                 // Default billable rate (0 = not shown)

// ── ERROR REPORTING (set to 0 on live site) ───────────────
error_reporting(0);
ini_set('display_errors', 0);
