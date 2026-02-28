# jawascript - Customer Support Website

A simple full-stack customer support website with:

- **Frontend**: HTML/CSS/JavaScript dashboard for submitting and viewing support tickets.
- **Backend**: Node.js HTTP API for FAQs and ticket management.

## Features

- Submit new support tickets
- View active tickets with status and priority badges
- View frequently asked questions
- REST API endpoints for tickets and FAQs

## Run locally

```bash
npm install
npm start
```

Open: `http://localhost:3000`

## API endpoints

- `GET /api/faqs`
- `GET /api/tickets`
- `POST /api/tickets`
- `PATCH /api/tickets/:id/status`

## Test

```bash
npm test
```
