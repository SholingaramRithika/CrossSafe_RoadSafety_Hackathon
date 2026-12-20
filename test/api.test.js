const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), os = require('os'), path = require('path');
test('API: routes, validation, submission, admin auth', async () => {
  const { app, PASS } = require('../src/server'), srv = app.listen(0), base = `http://localhost:${srv.address().port}`;
  const bak = path.join(__dirname, '..', 'data', 'hazards.json'), orig = fs.existsSync(bak) ? fs.readFileSync(bak) : null;
  try {
    for (const p of ['/', '/about', '/features', '/how-it-works', '/contact', '/dashboard', '/map', '/report', '/analytics', '/hotspots', '/recommendations', '/admin']) assert.equal((await fetch(base + p)).status, 200, p);
    assert.equal((await fetch(base + '/nope')).status, 404);
    const bad = await fetch(base + '/api/hazards', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }); assert.equal(bad.status, 400);
    const before = (await (await fetch(base + '/api/hazards')).json()).length;
    const ok = await fetch(base + '/api/hazards', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: 'Test pothole', category: 'pothole', severity: 'high', affected_users: 'both', latitude: 11, longitude: 77 }) });
    assert.equal(ok.status, 201); const h = await ok.json(); assert.ok(h.risk.score > 0);
    assert.equal((await (await fetch(base + '/api/hazards')).json()).length, before + 1);
    assert.equal((await fetch(base + '/api/hazards/' + h.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: '{"status":"Resolved"}' })).status, 401);
    const up = await fetch(base + '/api/hazards/' + h.id, { method: 'PATCH', headers: { 'Content-Type': 'application/json', 'x-admin-passcode': PASS }, body: '{"status":"Resolved","note":"fixed"}' });
    assert.equal((await up.json()).status, 'Resolved');
  } finally { srv.close(); if (orig) fs.writeFileSync(bak, orig); }
});
