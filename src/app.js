import express from 'express';

const app = express();

export function add(a, b) {
  return a + b;
}

function version() {
  return process.env.APP_VERSION || 'dev';
}

function parseNumber(value) {
  if (typeof value !== 'string' || value.trim() === '') return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

app.get('/', (_request, response) => {
  response.type('html').send(`<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>ITSD 85 CI/CD Lab</title></head>
  <body><main><h1>ITSD 85 CI/CD Lab</h1><p>Deployed application version: <strong>${version()}</strong></p><p>Try <a href="/health">/health</a> to verify the deployment.</p></main></body>
</html>`);
});

app.get('/health', (_request, response) => {
  response.json({ status: 'ok', version: version() });
});

app.get('/api/add', (request, response) => {
  const a = parseNumber(request.query.a);
  const b = parseNumber(request.query.b);
  if (a === null || b === null) {
    return response.status(400).json({ error: 'Query parameters a and b must be finite numbers.' });
  }
  return response.json({ result: add(a, b) });
});

export default app;
