// Операция «Корова» — онлайн-сервер: раздаёт игру и пересылает сообщения внутри комнат.
// Симуляцию мира ведёт браузер одного из игроков («хост»). Сервер только выбирает хоста и пересылает данные.
const http = require('http');
const fs = require('fs');
const path = require('path');
const { WebSocketServer } = require('ws');

const PORT = process.env.PORT || 8080;
const MAX = 8;
const PUB = path.join(__dirname, 'public');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.png': 'image/png', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.webmanifest': 'application/manifest+json' };

const rooms = new Map(); // code -> room
let nextPid = 1;

const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok'); }
  if (url.pathname === '/stats') {
    let players = 0; for (const r of rooms.values()) players += r.members.size;
    res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ rooms: rooms.size, players }));
  }
  let p = decodeURIComponent(url.pathname);
  if (p === '/' || p === '') p = '/index.html';
  const file = path.normalize(path.join(PUB, p));
  if (!file.startsWith(PUB)) { res.writeHead(403); return res.end(); }
  fs.readFile(file, (err, data) => {
    if (err) { res.writeHead(404); return res.end('not found'); }
    res.writeHead(200, { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': p === '/index.html' ? 'no-cache' : 'public, max-age=3600' });
    res.end(data);
  });
});

const ALPH = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
function newCode() { let c; do { c = ''; for (let i = 0; i < 5; i++) c += ALPH[Math.floor(Math.random() * ALPH.length)]; } while (rooms.has(c)); return c; }
const cleanCode = s => String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
const cleanName = s => (String(s || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 14)) || 'Pilot';

const GMS = ['classic', 'chaos', 'kotb', 'team', 'sudden'];
const cleanGm = g => GMS.includes(g) ? g : 'classic';
const MPS = ['random', 'farm', 'neon', 'storm'];
const cleanMp = m => MPS.includes(m) ? m : 'random';
function makeRoom(code, pub, gm, mp) { const r = { code, pub, gm: cleanGm(gm), mp: cleanMp(mp), members: new Map(), host: null, lastSnap: Date.now() }; rooms.set(code, r); return r; }

function peers(r) {
  const list = [...r.members.values()].map(m => ({ pid: m.pid, name: m.name, cos: m.cos }));
  const msg = JSON.stringify({ t: 'peers', host: r.host, code: r.code, pub: r.pub, gm: r.gm, mp: r.mp, list });
  for (const m of r.members.values()) send(m.ws, msg);
}
function send(ws, s) { if (ws.readyState === 1) ws.send(s); }

function pickHost(r, exclude) {
  let best = null;
  for (const m of r.members.values()) {
    if (m.pid === exclude || m.hidden) continue;
    if (!best || m.lastIn > best.lastIn) best = m;
  }
  if (!best) for (const m of r.members.values()) if (m.pid !== exclude) { best = m; break; }
  r.host = best ? best.pid : null; r.lastSnap = Date.now();
}

function leave(m) {
  const r = m.room; if (!r) return; m.room = null;
  r.members.delete(m.pid);
  if (!r.members.size) { rooms.delete(r.code); return; }
  if (r.host === m.pid) pickHost(r);
  peers(r);
}

const wss = new WebSocketServer({ server, maxPayload: 256 * 1024 });
wss.on('connection', ws => {
  const m = { ws, pid: 'p' + (nextPid++), name: 'Pilot', cos: {}, room: null, lastIn: Date.now(), hidden: false };
  ws.isAlive = true; ws.on('pong', () => ws.isAlive = true); ws.on('error', () => {});
  let win = 0, winT = Date.now();
  ws.on('message', raw => {
    // защита от спама: не больше 90 сообщений в секунду с одного игрока
    const now = Date.now(); if (now - winT > 1000) { winT = now; win = 0 } if (++win > 90) return;
    let d; try { d = JSON.parse(raw); } catch (e) { return; }
    const r = m.room;
    if (d.t === 'join') {
      if (r) leave(m);
      m.name = cleanName(d.name);
      const c = d.cos || {};
      m.cos = { shape: String(c.shape || 'classic').slice(0, 12), pilot: String(c.pilot || 'green').slice(0, 12), beam: String(c.beam || 'normal').slice(0, 12), color: Math.max(0, Math.min(19, c.color | 0)), trail: String(c.trail || 'none').slice(0, 12), arr: String(c.arr || 'none').slice(0, 12), drop: String(c.drop || 'none').slice(0, 12), gad: String(c.gad || 'dash').slice(0, 12), up: [0, 1, 2].map(i => Math.max(0, Math.min(3, (Array.isArray(c.up) ? c.up[i] : 0) | 0))) };
      let room = null; const gm = cleanGm(d.gm), mp = cleanMp(d.mp);
      if (d.mode === 'quick') {
        for (const x of rooms.values()) if (x.pub && x.gm === gm && (x.mp === mp || mp === 'random') && x.members.size < MAX && (!room || x.members.size > room.members.size)) room = x;
        if (!room) room = makeRoom(newCode(), true, gm, mp);
      } else if (d.mode === 'code') {
        const code = cleanCode(d.code);
        room = rooms.get(code);
        if (room && room.members.size >= MAX) { send(ws, JSON.stringify({ t: 'full' })); return; }
        if (!room) room = makeRoom(code.length >= 4 ? code : newCode(), false, gm, mp);
      } else room = makeRoom(newCode(), false, gm, mp);
      m.room = room; room.members.set(m.pid, m);
      if (!room.host) { room.host = m.pid; room.lastSnap = Date.now(); }
      send(ws, JSON.stringify({ t: 'welcome', pid: m.pid, code: room.code }));
      peers(room);
      return;
    }
    if (!r) return;
    if (d.t === 'in') {
      m.lastIn = Date.now();
      if (r.host && r.host !== m.pid) { d.pid = m.pid; const h = r.members.get(r.host); if (h) send(h.ws, JSON.stringify(d)); }
    } else if (d.t === 'snap') {
      if (r.host !== m.pid) return;
      r.lastSnap = Date.now();
      const s = raw.toString();
      for (const o of r.members.values()) if (o !== m) send(o.ws, s);
    } else if (d.t === 'vis') {
      m.hidden = !!d.hidden;
      if (m.hidden && r.host === m.pid && r.members.size > 1) { pickHost(r, m.pid); if (r.host !== m.pid) peers(r); }
    } else if (d.t === 'leave') leave(m);
  });
  ws.on('close', () => leave(m));
});

// Хост пропал (вкладка свернулась, связь подвисла) — передаём роль другому.
setInterval(() => {
  const now = Date.now();
  for (const r of rooms.values()) {
    if (r.members.size > 1 && now - r.lastSnap > 3000) { const old = r.host; pickHost(r, old); if (r.host !== old) peers(r); }
  }
}, 1000);
setInterval(() => { for (const ws of wss.clients) { if (!ws.isAlive) { ws.terminate(); continue; } ws.isAlive = false; ws.ping(); } }, 15000);

server.on('error', e => { console.error(e); process.exit(1); });
process.on('uncaughtException', e => console.error('uncaught', e));
server.listen(PORT, () => console.log('Операция «Корова» онлайн: http://localhost:' + PORT));
