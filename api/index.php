<?php

// Vercel serverless entry point for Laravel.
// The serverless filesystem is read-only, so Laravel needs writable paths in /tmp.
foreach (['/tmp/views', '/tmp/cache', '/tmp/sessions'] as $dir) {
    if (! is_dir($dir)) {
        @mkdir($dir, 0755, true);
    }
}

// vercel-php reports the full request path as SCRIPT_NAME.
// Reset it so Laravel reads the route path from REQUEST_URI.
$_SERVER['SCRIPT_NAME'] = '/index.php';
$_SERVER['PHP_SELF'] = '/index.php';

require __DIR__.'/../public/index.php';
