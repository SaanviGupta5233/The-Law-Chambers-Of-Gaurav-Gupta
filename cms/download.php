<?php

// Serve uploaded documents through this endpoint so storage paths stay private.
require_once __DIR__ . '/includes/functions.php';

header('Access-Control-Allow-Origin: ' . ALLOWED_ORIGIN);

$id = trim($_GET['id'] ?? '');
if ($id === '') {
    http_response_code(400);
    exit('Missing article ID.');
}

try {
    $statement = db()->prepare(
        'SELECT * FROM lcgg_articles WHERE id = ? AND published = 1'
    );
    $statement->execute([$id]);
    $article = $statement->fetch();
} catch (Exception $exception) {
    http_response_code(500);
    exit('Database error.');
}

if (!$article || empty($article['file_path'])) {
    http_response_code(404);
    exit('File not found.');
}

$filePath = UPLOAD_DIR . '/' . $article['file_path'];
if (!is_file($filePath) || !file_exists($filePath)) {
    http_response_code(404);
    exit('File not available.');
}

$mimeType = $article['file_type']
    ?: mime_content_type($filePath)
    ?: 'application/octet-stream';

$displayName = preg_replace(
    '/[^a-zA-Z0-9._\- ]/',
    '_',
    $article['file_name'] ?: 'document'
);

$inlineTypes = [
    'application/pdf',
    'image/jpeg',
    'image/png',
    'image/gif',
];
$disposition = in_array($mimeType, $inlineTypes, true)
    ? 'inline'
    : 'attachment';

header('Content-Type: ' . $mimeType);
header('Content-Disposition: ' . $disposition . '; filename="' . $displayName . '"');
header('Content-Length: ' . filesize($filePath));
header('Cache-Control: private, max-age=3600');
header('X-Content-Type-Options: nosniff');

readfile($filePath);
exit;
