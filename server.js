const http = require('node:http');
const fs = require('node:fs');
const path = require('node:path');
const { URL } = require('node:url');

const PORT = process.env.PORT || 3000;
const publicDir = path.join(__dirname, 'public');

const faqs = [
  {
    id: 1,
    question: 'How quickly will I get a response?',
    answer: 'Our support team responds to new tickets within 24 hours.'
  },
  {
    id: 2,
    question: 'How can I track my request?',
    answer: 'After submitting a ticket, your dashboard lists live status updates.'
  },
  {
    id: 3,
    question: 'Can I update my ticket details?',
    answer: 'Yes, reply in the conversation thread and our team will keep the context.'
  }
];

const tickets = [
  {
    id: 1,
    name: 'Alex Rivera',
    email: 'alex@example.com',
    subject: 'Unable to reset password',
    message: 'The reset email does not arrive when I click forgot password.',
    priority: 'high',
    status: 'open',
    createdAt: new Date().toISOString()
  }
];

const allowedPriorities = new Set(['low', 'medium', 'high']);
const allowedStatuses = new Set(['open', 'in_progress', 'resolved', 'closed']);

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(payload));
}

function sendFile(res, filePath) {
  fs.readFile(filePath, (error, content) => {
    if (error) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }

    const extension = path.extname(filePath);
    const contentTypes = {
      '.html': 'text/html; charset=utf-8',
      '.css': 'text/css; charset=utf-8',
      '.js': 'application/javascript; charset=utf-8'
    };

    res.writeHead(200, {
      'Content-Type': contentTypes[extension] || 'application/octet-stream'
    });
    res.end(content);
  });
}

function parseRequestBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';

    req.on('data', (chunk) => {
      data += chunk;
    });

    req.on('end', () => {
      if (!data) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(data));
      } catch (error) {
        reject(new Error('Invalid JSON body.'));
      }
    });
  });
}

function createServer() {
  return http.createServer(async (req, res) => {
    const requestUrl = new URL(req.url, `http://${req.headers.host}`);
    const { pathname } = requestUrl;

    if (req.method === 'GET' && pathname === '/api/faqs') {
      sendJson(res, 200, faqs);
      return;
    }

    if (req.method === 'GET' && pathname === '/api/tickets') {
      sendJson(res, 200, tickets);
      return;
    }

    if (req.method === 'POST' && pathname === '/api/tickets') {
      try {
        const { name, email, subject, message, priority = 'medium' } = await parseRequestBody(req);

        if (!name || !email || !subject || !message) {
          sendJson(res, 400, { error: 'name, email, subject, and message are required.' });
          return;
        }

        if (!allowedPriorities.has(priority)) {
          sendJson(res, 400, {
            error: `priority must be one of: ${Array.from(allowedPriorities).join(', ')}`
          });
          return;
        }

        const newTicket = {
          id: tickets.length ? tickets[0].id + 1 : 1,
          name,
          email,
          subject,
          message,
          priority,
          status: 'open',
          createdAt: new Date().toISOString()
        };

        tickets.unshift(newTicket);
        sendJson(res, 201, newTicket);
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/tickets/') && pathname.endsWith('/status')) {
      const parts = pathname.split('/');
      const ticketId = Number.parseInt(parts[3], 10);

      try {
        const { status } = await parseRequestBody(req);
        if (!allowedStatuses.has(status)) {
          sendJson(res, 400, {
            error: `status must be one of: ${Array.from(allowedStatuses).join(', ')}`
          });
          return;
        }

        const ticket = tickets.find((item) => item.id === ticketId);

        if (!ticket) {
          sendJson(res, 404, { error: 'Ticket not found.' });
          return;
        }

        ticket.status = status;
        sendJson(res, 200, ticket);
      } catch (error) {
        sendJson(res, 400, { error: error.message });
      }
      return;
    }

    if (req.method === 'GET') {
      const requestedPath = pathname === '/' ? '/index.html' : pathname;
      const normalizedPath = path.normalize(requestedPath).replace(/^([.][.][/\\])+/, '');
      const filePath = path.join(publicDir, normalizedPath);

      if (!filePath.startsWith(publicDir)) {
        res.writeHead(403, { 'Content-Type': 'text/plain' });
        res.end('Forbidden');
        return;
      }

      sendFile(res, filePath);
      return;
    }

    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ error: 'Not found' }));
  });
}

if (require.main === module) {
  createServer().listen(PORT, () => {
    console.log(`Customer support server listening on http://localhost:${PORT}`);
  });
}

module.exports = { createServer };
