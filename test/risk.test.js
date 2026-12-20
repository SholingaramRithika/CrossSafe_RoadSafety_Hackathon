const test = require('node:test'), assert = require('node:assert');
const { scoreHazard, levelFor, scoreAll, hotspots } = require('../src/risk');
const base = { category: 'unsafe_crossing', severity: 'high', affected_users: 'pedestrians' };
test('score within 0-100 and has 5 factors', () => {
  const r = scoreHazard({ ...base, severity: 'critical', affected_users: 'both' }, 99);
  assert.ok(r.score >= 0 && r.score <= 100); assert.equal(r.factors.length, 5);
});
test('higher severity gives higher score', () => {
  assert.ok(scoreHazard({ ...base, severity: 'critical' }).score > scoreHazard({ ...base, severity: 'low' }).score);
});
test('frequency raises score and caps at 20', () => {
  const a = scoreHazard(base, 0).score, b = scoreHazard(base, 2).score, c = scoreHazard(base, 50).score;
  assert.ok(b > a); assert.equal(c - a, 20);
});
test('level thresholds', () => {
  assert.equal(levelFor(30), 'Low'); assert.equal(levelFor(31), 'Moderate');
  assert.equal(levelFor(61), 'High'); assert.equal(levelFor(81), 'Critical');
});
test('hotspot groups nearby open reports, ignores resolved', () => {
  const mk = (id, lat, st = 'Submitted') => ({ id, ...base, latitude: lat, longitude: 77, status: st, location: 'x' });
  const s = scoreAll([mk(1, 11), mk(2, 11.0005), mk(3, 11.0006, 'Resolved'), mk(4, 12)]);
  const h = hotspots(s); assert.equal(h.length, 1); assert.equal(h[0].reports, 2);
});
