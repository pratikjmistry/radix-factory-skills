// QBR mini API. Start with startServer(0) in tests; it resolves to { url, close }.
import http from 'node:http';
import { dueDate } from './due.js';

export function startServer(port = 0) {
  const accounts = new Map([['acme', { id: 'acme', tier: 1, lastHeld: '2026-01-10', scheduled: null }]]);
  const send = (res, code, body) => { res.writeHead(code, { 'content-type': 'application/json' }); res.end(JSON.stringify(body)); };
  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url, 'http://x');
    const m = url.pathname.match(/^\/accounts\/([^/]+)(\/qbrs)?$/);
    const acc = m && accounts.get(m[1]);
    if (!acc) return send(res, 404, { error: 'no such account' });
    if (req.method === 'GET' && !m[2]) {
      const tier = Number(url.searchParams.get('tier') || acc.tier);
      return send(res, 200, { id: acc.id, tier, dueDate: dueDate(acc.lastHeld, tier), scheduled: acc.scheduled });
    }
    if (req.method === 'POST' && m[2]) {
      let raw = ''; for await (const c of req) raw += c;
      const { date } = JSON.parse(raw || '{}');
      // Schedules a QBR. (The one-scheduled-QBR rule, BAC-4, is meant to be enforced here.)
      acc.scheduled = date;
      return send(res, 201, { id: acc.id, scheduled: acc.scheduled });
    }
    return send(res, 405, { error: 'method not allowed' });
  });
  return new Promise((resolve) => server.listen(port, () => {
    const { port: p } = server.address();
    resolve({ url: `http://127.0.0.1:${p}`, close: () => new Promise((r) => server.close(r)) });
  }));
}
