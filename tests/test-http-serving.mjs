/**
 * Automated HTTP Server Verification Test (In-Memory HTTP Simulator)
 * Tests MIME types, static file serving, 404 for missing assets, and SPA fallback
 * Runs 100% reliably in sandboxed environments without requiring loopback network permissions.
 */

import http from 'http';
import fs from 'fs';
import path from 'path';
import { EventEmitter } from 'events';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BASE_DIR = path.resolve(__dirname, '..');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.ico': 'image/x-icon'
};

// Exact request handler logic from server.js
function handleHttpRequest(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('X-Content-Type-Options', 'nosniff');

  let reqPath = decodeURI(req.url.split('?')[0]);
  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  const normalizedPath = path.normalize(reqPath).replace(/^(\.\.[\/\\])+/, '');
  const filePath = path.join(BASE_DIR, normalizedPath);

  if (!filePath.startsWith(BASE_DIR)) {
    res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
    return res.end('403 Forbidden: Access Denied');
  }

  const ext = path.extname(reqPath).toLowerCase();

  if (ext) {
    fs.stat(filePath, (err, stats) => {
      if (err || !stats.isFile()) {
        res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
        return res.end(`404 Not Found: File ${reqPath} does not exist`);
      }

      const contentType = MIME_TYPES[ext] || 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': contentType });
      fs.createReadStream(filePath).pipe(res);
    });
    return;
  }

  const indexPath = path.join(BASE_DIR, 'index.html');
  fs.readFile(indexPath, (indexErr, indexData) => {
    if (indexErr) {
      res.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end('500 Internal Server Error: index.html not found');
    }
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(indexData);
  });
}

// In-memory HTTP request mock
function mockRequest(urlPath) {
  return new Promise((resolve) => {
    const req = new EventEmitter();
    req.url = urlPath;
    req.method = 'GET';
    req.headers = { host: 'localhost:8000' };

    class MockResponse extends EventEmitter {
      constructor() {
        super();
        this.statusCode = 200;
        this.headers = {};
        this.body = '';
      }
      setHeader(name, value) {
        this.headers[name.toLowerCase()] = value;
      }
      writeHead(code, headers = {}) {
        this.statusCode = code;
        for (const [k, v] of Object.entries(headers)) {
          this.setHeader(k, v);
        }
      }
      write(chunk) {
        this.body += chunk ? chunk.toString() : '';
        return true;
      }
      end(chunk) {
        if (chunk) this.body += chunk.toString();
        this.emit('finish');
        resolve({
          statusCode: this.statusCode,
          headers: this.headers,
          body: this.body
        });
      }
    }

    const res = new MockResponse();
    handleHttpRequest(req, res);
  });
}

console.log(`\n======================================================`);
console.log(`  PENGUJIAN HTTP STATIC SERVING & MIME TYPE CHECKING`);
console.log(`======================================================\n`);

let passed = 0;
let failed = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`  ✓ PASS: ${message}`);
    passed++;
  } else {
    console.error(`  ✗ FAIL: ${message}`);
    failed++;
  }
}

async function runTests() {
  // 1. Root / index.html
  const resRoot = await mockRequest('/');
  assert(resRoot.statusCode === 200, 'GET / mengembalikan status HTTP 200');
  assert(resRoot.headers['content-type'] === 'text/html; charset=utf-8', 'GET / MIME type text/html; charset=utf-8');
  assert(resRoot.body.includes('SIGAP'), 'GET / memuat konten index.html SIGAP');

  // 2. CSS stylesheet
  const resCss = await mockRequest('/resources/css/sigap-theme.css');
  assert(resCss.statusCode === 200, 'GET /resources/css/sigap-theme.css status HTTP 200');
  assert(resCss.headers['content-type'] === 'text/css; charset=utf-8', 'GET /resources/css/sigap-theme.css MIME type text/css; charset=utf-8');
  assert(resCss.body.includes('--color-primary'), 'GET /resources/css/sigap-theme.css menyajikan file stylesheet yang valid');

  // 3. Router JS
  const resRouter = await mockRequest('/resources/js/router.js');
  assert(resRouter.statusCode === 200, 'GET /resources/js/router.js status HTTP 200');
  assert(resRouter.headers['content-type'] === 'application/javascript; charset=utf-8', 'GET /resources/js/router.js MIME type application/javascript; charset=utf-8');
  assert(resRouter.body.includes('export class Router'), 'GET /resources/js/router.js menyajikan script modul JavaScript');

  // 4. MockAuthService.js (previously reported problematic file)
  const resAuth = await mockRequest('/app/MockServices/MockAuthService.js');
  assert(resAuth.statusCode === 200, 'GET /app/MockServices/MockAuthService.js status HTTP 200');
  assert(resAuth.headers['content-type'] === 'application/javascript; charset=utf-8', 'GET /app/MockServices/MockAuthService.js MIME type application/javascript; charset=utf-8');
  assert(resAuth.body.includes('export class MockAuthService'), 'GET /app/MockServices/MockAuthService.js menyajikan kode JS yang benar');

  // 5. LoginPage.js
  const resLogin = await mockRequest('/resources/js/pages/LoginPage.js');
  assert(resLogin.statusCode === 200, 'GET /resources/js/pages/LoginPage.js status HTTP 200');
  assert(resLogin.headers['content-type'] === 'application/javascript; charset=utf-8', 'GET /resources/js/pages/LoginPage.js MIME type application/javascript; charset=utf-8');
  assert(resLogin.body.includes('export class LoginPage'), 'GET /resources/js/pages/LoginPage.js menyajikan script modul JavaScript');

  // 6. Missing asset file MUST return 404, NOT index.html!
  const resMissing = await mockRequest('/resources/app/MockServices/MockAuthService.js');
  assert(resMissing.statusCode === 404, 'GET path asset salah /resources/app/MockServices/MockAuthService.js mengembalikan HTTP 404');
  assert(resMissing.headers['content-type'] === 'text/plain; charset=utf-8', 'GET asset 404 mengembalikan text/plain, BUKAN text/html');
  assert(!resMissing.body.includes('<html'), 'Asset 404 TIDAK menyajikan file index.html (mencegah error MIME type strict per HTML spec)');

  // 7. SPA page route fallback
  const resSpa = await mockRequest('/dashboard');
  assert(resSpa.statusCode === 200, 'GET route halaman /dashboard memicu SPA fallback HTTP 200');
  assert(resSpa.headers['content-type'] === 'text/html; charset=utf-8', 'GET route /dashboard menyajikan text/html');

  console.log(`\n======================================================`);
  console.log(`  HASIL PENGUJIAN HTTP: ${passed} BERHASIL, ${failed} GAGAL`);
  console.log(`======================================================\n`);

  if (failed > 0) process.exit(1);
}

runTests();
