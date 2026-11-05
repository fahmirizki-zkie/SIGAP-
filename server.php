<?php
/**
 * PHP Built-in Server Router for SIGAP
 * Jalankan dengan: php -S localhost:8000 server.php
 */

$uri = urldecode(parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH));
$file = __DIR__ . $uri;
$ext = pathinfo($uri, PATHINFO_EXTENSION);

// Set proper headers
header('Access-Control-Allow-Origin: *');
header('X-Content-Type-Options: nosniff');

if ($ext !== '') {
    if (file_exists($file) && !is_dir($file)) {
        // Map correct MIME types
        $mimes = [
            'js' => 'application/javascript; charset=utf-8',
            'mjs' => 'application/javascript; charset=utf-8',
            'css' => 'text/css; charset=utf-8',
            'json' => 'application/json; charset=utf-8',
            'svg' => 'image/svg+xml; charset=utf-8',
            'csv' => 'text/csv; charset=utf-8',
            'html' => 'text/html; charset=utf-8',
        ];
        if (isset($mimes[$ext])) {
            header('Content-Type: ' . $mimes[$ext]);
            readfile($file);
            exit;
        }
        return false; // let PHP server handle other static files
    } else {
        // Asset not found -> return 404, never fallback to index.html for assets
        http_response_code(404);
        header('Content-Type: text/plain; charset=utf-8');
        echo "404 Not Found: Asset {$uri} does not exist";
        exit;
    }
}

// Fallback to index.html for SPA page routes
header('Content-Type: text/html; charset=utf-8');
require_once __DIR__ . '/index.html';
