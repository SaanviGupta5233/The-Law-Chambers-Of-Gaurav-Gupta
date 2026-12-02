# CMS and Team Portal

## Request flow

1. `index.html` is the admin sign-in page. It loads `css/admin.css` and `js/login.js`.
2. After sign-in, the dashboard opens at `admin.html` and loads `js/admin.js`.
3. `team.html` is the team portal. It loads `css/team.css` and `js/team.js`.
4. The admin and team portals send requests to `api.php`.
5. `api.php` loads the database settings and shared helpers from `includes/`.
6. `download.php` serves published article files from the private `uploads/` folder.

## File map

```text
cms/
├── index.html                 Admin sign-in page
├── admin.html                 Authenticated admin dashboard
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
├── change-admin-login.sql     One-time admin credential migration
└── add-publication-type.sql   One-time publication section migration
```

## Setup order

1. Create a MySQL database and update `includes/config.php` with its connection details.
2. Import `setup.sql` into the database for a fresh installation.
3. For an existing installation, run `change-admin-login.sql` if needed and run `add-publication-type.sql` once to separate Built-In Publications from Recent Uploads.
4. Upload the whole `cms/` folder to a PHP host. Keep `includes/` and `uploads/` private; the `.htaccess` files enforce that on Apache.

After a successful admin sign-in, the portal opens `admin.html`. Uploaded publications appear in the Insights section according to the destination selected in the upload dialog.
