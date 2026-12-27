const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');

// Mock src/config/db sebelum memuat server.js agar smoke test berjalan tanpa DB aktif
const dbPath = require.resolve('../src/config/db');
require.cache[dbPath] = {
  id: dbPath,
  filename: dbPath,
  loaded: true,
  exports: {
    sequelize: {
      define: () => ({
        hasMany: () => {},
        belongsTo: () => {},
        count: async () => 0,
        findAll: async () => [],
        findOne: async () => null,
        findByPk: async () => null
      }),
      authenticate: async () => {},
      sync: async () => {},
      transaction: async (cb) => cb({ LOCK: { UPDATE: 'UPDATE' } })
    },
    connectDatabase: async () => {}
  }
};

const app = require('../server');

let server;
let baseUrl;

test.before(async () => {
  await new Promise((resolve) => {
    server = http.createServer(app);
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
});

test('GET / mengembalikan info navigasi API, Swagger, dan Chatbot', async () => {
  const res = await fetch(`${baseUrl}/`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.success, true);
  assert.equal(body.data.docs, '/api-docs');
  assert.equal(body.data.chatbot_ui, '/chatbot');
});

test('GET /api-docs menyajikan halaman Swagger UI', async () => {
  const res = await fetch(`${baseUrl}/api-docs`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /swagger-ui/i);
  assert.match(html, /\/openapi\.json/);
});

test('GET /openapi.json valid OpenAPI 3.0.3 dengan seluruh endpoint utama dan chatbot', async () => {
  const res = await fetch(`${baseUrl}/openapi.json`);
  assert.equal(res.status, 200);
  const spec = await res.json();
  assert.equal(spec.openapi, '3.0.3');
  assert.ok(spec.components.securitySchemes.bearerAuth);

  const expectedPaths = [
    '/health',
    '/auth/register',
    '/auth/login',
    '/auth/refresh',
    '/auth/logout',
    '/auth/me',
    '/users',
    '/categories',
    '/suppliers',
    '/products',
    '/products/low-stock',
    '/transactions',
    '/reports/stock',
    '/reports/transactions',
    '/chatbot/summary',
    '/chatbot/ask'
  ];

  for (const p of expectedPaths) {
    assert.ok(spec.paths[p], `Path OpenAPI ${p} harus tersedia`);
  }
});

test('GET /chatbot menyajikan halaman UI Chatbot WarungSync', async () => {
  const res = await fetch(`${baseUrl}/chatbot`);
  assert.equal(res.status, 200);
  const html = await res.text();
  assert.match(html, /WarungSync AI Assistant/);
  assert.match(html, /\/api\/chatbot\/ask/);
});

test('Endpoint terproteksi mengembalikan 401 tanpa Bearer Token', async () => {
  const protectedRoutes = ['/api/products', '/api/users', '/api/reports/stock'];
  for (const route of protectedRoutes) {
    const res = await fetch(`${baseUrl}${route}`);
    assert.equal(res.status, 401, `${route} harus mengembalikan 401 tanpa token`);
  }
});

test('POST /api/auth/login dengan body kosong mengembalikan 400', async () => {
  const res = await fetch(`${baseUrl}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({})
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
});

test('POST /api/chatbot/ask dengan pesan kosong mengembalikan 400', async () => {
  const res = await fetch(`${baseUrl}/api/chatbot/ask`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message: '' })
  });
  assert.equal(res.status, 400);
  const body = await res.json();
  assert.equal(body.success, false);
});
