# Law Chambers of Gaurav Gupta Website

## Project layout

```text
lcgg-final-upload/
├── index.html                 Main public website
├── css/                       Public website styles
├── js/                        Public website behavior
├── json/                      Structured data
├── cms/                       Admin and team portals, PHP API, and database setup
└── archive/
    └── lcgg-final-legacy/     Older public website kept for reference
```

The public page loads published insights from `cms/api.php` and opens files through
`cms/download.php`. The navigation menu links to the admin and team sign-in pages.

Team accounts are created by an administrator. The **Sign Up / Request Access**
menu option starts an email request instead of allowing unapproved public accounts.

## Running locally

The public website can be previewed with a static server. The CMS login, database,
and published insights require PHP and MySQL, so use a PHP-enabled local server
such as XAMPP or the production host for those features. Configure `cms/includes/config.php`
and import `cms/setup.sql` before signing in.
If your database was set up earlier, run `cms/add-publication-type.sql` once so
uploaded items can be separated into Built-In Publications and Recent Uploads.
