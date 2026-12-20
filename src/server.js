const express = require('express'), fs = require('fs'), path = require('path'), crypto = require('crypto');
const { scoreAll, hotspots, recommend } = require('./risk'), seed = require('./seed');
const DB = path.join(__dirname, '..', 'data', 'hazards.json');
const CATS = ['pothole','poor_lighting','unsafe_crossing','footpath','dangerous_intersection','missing_signs','waterlogging','obstructed_visibility','other'];
const STATUS = ['Submitted','Under Review','Action Required','Resolved'];
const load = () => { if (!fs.existsSync(DB)) { fs.mkdirSync(path.dirname(DB), { recursive: true }); fs.writeFileSync(DB, JSON.stringify(seed(), null, 2)); } return JSON.parse(fs.readFileSync(DB, 'utf8')); };
const save = d => fs.writeFileSync(DB, JSON.stringify(d, null, 2));
const PASS = process.env.ADMIN_PASSCODE || crypto.randomBytes(4).toString('hex');
const app = express(); app.use(express.json({ limit: '100kb' }));
app.use(express.static(path.join(__dirname, '..', 'public'), { index: false }));
const view = () => scoreAll(load());
app.get('/api/hazards', (q, r) => r.json(view()));
app.post('/api/hazards', (q, r) => {
  const b = q.body || {}, e = [];
  if (!b.title || String(b.title).trim().length < 4) e.push('Title must be at least 4 characters.');
  if (!CATS.includes(b.category)) e.push('Choose a valid category.');
  if (!['low','medium','high','critical'].includes(b.severity)) e.push('Choose a severity.');
  if (!['pedestrians','two_wheeler','both'].includes(b.affected_users)) e.push('Choose affected road users.');
  const lat = Number(b.latitude), lng = Number(b.longitude);
  if (!Number.isFinite(lat) || lat < -90 || lat > 90 || !Number.isFinite(lng) || lng < -180 || lng > 180) e.push('Pick a valid location on the map or enter coordinates.');
  if (e.length) return r.status(400).json({ errors: e });
  const d = load(), now = new Date().toISOString();
  const h = { id: Math.max(0, ...d.map(x => x.id)) + 1, category: b.category, title: String(b.title).trim().slice(0, 120), description: String(b.description || '').slice(0, 1000),
    location: String(b.location || 'Pinned location').slice(0, 120), latitude: lat, longitude: lng, severity: b.severity, affected_users: b.affected_users,
    status: 'Submitted', demo: false, created_at: now, updated_at: now, notes: [] };
  d.push(h); save(d); r.status(201).json(scoreAll(d).find(x => x.id === h.id));
});
const admin = (q, r, n) => q.get('x-admin-passcode') === PASS ? n() : r.status(401).json({ errors: ['Admin passcode required.'] });
app.post('/api/admin/login', (q, r) => (q.body || {}).passcode === PASS ? r.json({ ok: true }) : r.status(401).json({ errors: ['Incorrect passcode.'] }));
app.patch('/api/hazards/:id', admin, (q, r) => {
  const d = load(), h = d.find(x => x.id === +q.params.id); if (!h) return r.status(404).json({ errors: ['Not found.'] });
  const { status, note } = q.body || {};
  if (status !== undefined) { if (!STATUS.includes(status)) return r.status(400).json({ errors: ['Invalid status.'] }); h.status = status; }
  if (note && String(note).trim()) h.notes.push({ note: String(note).trim().slice(0, 500), created_at: new Date().toISOString() });
  h.updated_at = new Date().toISOString(); save(d); r.json(scoreAll(d).find(x => x.id === h.id));
});
app.get('/api/hotspots', (q, r) => r.json(hotspots(view())));
app.get('/api/recommendations', (q, r) => r.json(view().filter(h => h.status !== 'Resolved').sort((a, b) => b.risk.score - a.risk.score).map(recommend)));
app.get('/api/stats', (q, r) => {
  const v = view(), by = (f) => v.reduce((m, h) => (m[f(h)] = (m[f(h)] || 0) + 1, m), {}), day = by(h => h.created_at.slice(0, 10));
  r.json({ total: v.length, high: v.filter(h => ['High','Critical'].includes(h.risk.level) && h.status !== 'Resolved').length, hotspots: hotspots(v).length,
    resolved: v.filter(h => h.status === 'Resolved').length, byCategory: by(h => h.category), byLevel: by(h => h.risk.level), byUsers: by(h => h.affected_users),
    byStatus: by(h => h.status), byDay: Object.entries(day).sort(), topLocations: Object.entries(by(h => h.location)).sort((a, b) => b[1] - a[1]).slice(0, 5), demoCount: v.filter(h => h.demo).length });
});
const ROUTES = ['/','/about','/features','/how-it-works','/contact','/dashboard','/map','/report','/analytics','/hotspots','/recommendations','/admin'];
app.use('/api', (q, r) => r.status(404).json({ errors: ['Unknown API route.'] }));
app.get('*', (q, r) => r.status(ROUTES.includes(q.path.replace(/(.)\/$/, '$1')) ? 200 : 404).sendFile(path.join(__dirname, '..', 'public', 'index.html')));
if (require.main === module) app.listen(process.env.PORT || 3000, () => console.log(`CrossSafe on http://localhost:${process.env.PORT || 3000}\nAdmin passcode (demo mode): ${PASS}`));
module.exports = { app, PASS };
