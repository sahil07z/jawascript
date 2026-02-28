const test = require('node:test');
const assert = require('node:assert/strict');
const { createServer } = require('../server');

let server;
let baseUrl;

test.before(() => {
  server = createServer().listen(0);
  const { port } = server.address();
  baseUrl = `http://127.0.0.1:${port}`;
});

test.after(() => {
  server.close();
});

test('GET /api/faqs returns seeded FAQs', async () => {
  const response = await fetch(`${baseUrl}/api/faqs`);
  assert.equal(response.status, 200);
  const faqs = await response.json();
  assert.ok(Array.isArray(faqs));
  assert.ok(faqs.length >= 1);
});

test('POST /api/tickets creates a ticket', async () => {
  const response = await fetch(`${baseUrl}/api/tickets`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Jamie',
      email: 'jamie@example.com',
      subject: 'Bug in dashboard',
      message: 'The dashboard crashes when clicking reports.',
      priority: 'high'
    })
  });

  assert.equal(response.status, 201);
  const ticket = await response.json();
  assert.equal(ticket.status, 'open');
  assert.equal(ticket.priority, 'high');
});
