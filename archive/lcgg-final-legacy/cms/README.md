# CMS and Team Portal

## Request flow

1. `index.html` is the admin portal. It loads `css/admin.css` and `js/admin.js`.
2. `team.html` is the team portal. It loads `css/team.css` and `js/team.js`.
3. Both portals send requests to `api.php`.
4. `api.php` loads the database settings and shared helpers from `includes/`.
5. `download.php` serves published article files from the private `uploads/` folder.

## File map

```text
cms/
├── index.html                 Admin portal
├── team.html                  Team portal
├── api.php                    API routes and handlers
├── download.php               Protected article downloads
├── includes/
│   ├── config.php             Database and site settings
│   └── functions.php          Database connection and shared helpers
├── css/
│   ├── admin.css              Admin portal styles
│   └── team.css               Team portal styles
├── js/
│   ├── admin.js               Admin portal behavior
│   └── team.js                Team portal behavior
├── uploads/                   Private uploaded files
├── setup.sql                  Database schema and initial records
└── change-admin-login.sql     One-time migration for an existing admin account
```

## Setup order

1. Create a MySQL database and update `includes/config.php` with its connection details.
2. Import `setup.sql` into the database for a fresh installation.
3. For an existing installation, run `change-admin-login.sql` once if you need to apply the replacement admin credentials.
4. Upload the whole `cms/` folder to a PHP host. Keep `includes/` and `uploads/` private; the `.htaccess` files enforce that on Apache.
