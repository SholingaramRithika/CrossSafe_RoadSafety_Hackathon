// CrossSafe risk engine: explainable, rule-based PRIORITISATION score (0-100).
// Not a validated crash probability; weights need calibration with field data.
const CONFIG = {
  thresholds: { low: 30, moderate: 60, high: 80 }, // <=30 Low, <=60 Moderate, <=80 High, else Critical
  severity: { low: 10, medium: 20, high: 30, critical: 40 },          // max 40
  vulnerability: { pedestrians: 12, two_wheeler: 12, both: 15 },       // max 15
  visibility: { poor_lighting: 15, obstructed_visibility: 12, dangerous_intersection: 8, unsafe_crossing: 8, waterlogging: 6, missing_signs: 6, pothole: 3, footpath: 2, other: 2 }, // max 15
  environment: { unsafe_crossing: 10, dangerous_intersection: 10, pothole: 7, footpath: 6, waterlogging: 6, missing_signs: 5, poor_lighting: 4, obstructed_visibility: 5, other: 2 }, // max 10
  frequencyPerReport: 5, frequencyMax: 20, // nearby reports within radius
};
function levelFor(score, t = CONFIG.thresholds) {
  return score <= t.low ? 'Low' : score <= t.moderate ? 'Moderate' : score <= t.high ? 'High' : 'Critical';
}
function scoreHazard(h, nearbyCount = 0, cfg = CONFIG) {
  const sev = cfg.severity[h.severity] ?? 0;
  const vul = cfg.vulnerability[h.affected_users] ?? 0;
  const vis = cfg.visibility[h.category] ?? 2;
  const env = cfg.environment[h.category] ?? 2;
  const freq = Math.min(cfg.frequencyMax, Math.max(0, nearbyCount) * cfg.frequencyPerReport);
  const score = Math.min(100, Math.round(sev + vul + vis + env + freq));
  const factors = [
    { name: 'Severity', points: sev, max: 40, why: `Reported severity is ${h.severity}.` },
    { name: 'Vulnerable road users', points: vul, max: 15, why: `Affects ${String(h.affected_users).replace('_', '-')} users.` },
    { name: 'Visibility / lighting', points: vis, max: 15, why: `Category "${h.category}" weighted for visibility impact.` },
    { name: 'Road environment', points: env, max: 10, why: `Category "${h.category}" weighted for crossing/road context.` },
    { name: 'Report frequency', points: freq, max: 20, why: `${nearbyCount} other report(s) within ${cfg.radius ?? 200} m.` },
  ];
  return { score, level: levelFor(score, cfg.thresholds), factors,
    explanation: factors.filter(f => f.points > 0).sort((a, b) => b.points - a.points).slice(0, 3).map(f => `${f.name} (+${f.points})`).join(', ') + '. Prototype prioritisation score; requires calibration with field data.' };
}
function distM(a, b) {
  const R = 6371000, r = x => x * Math.PI / 180;
  const dLa = r(b.latitude - a.latitude), dLo = r(b.longitude - a.longitude);
  const q = Math.sin(dLa / 2) ** 2 + Math.cos(r(a.latitude)) * Math.cos(r(b.latitude)) * Math.sin(dLo / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(q));
}
function scoreAll(hazards, radius = 200) {
  return hazards.map(h => {
    const n = hazards.filter(o => o.id !== h.id && o.status !== 'Resolved' && distM(h, o) <= radius).length;
    return { ...h, nearby: n, risk: scoreHazard(h, n, { ...CONFIG, radius }) };
  });
}
function hotspots(scored, radius = 200, minReports = 2) {
  const open = scored.filter(h => h.status !== 'Resolved'), used = new Set(), out = [];
  for (const h of [...open].sort((a, b) => b.risk.score - a.risk.score)) {
    if (used.has(h.id)) continue;
    const members = open.filter(o => !used.has(o.id) && distM(h, o) <= radius);
    if (members.length < minReports) continue;
    members.forEach(m => used.add(m.id));
    const cats = {}; members.forEach(m => cats[m.category] = (cats[m.category] || 0) + 1);
    const top = Object.entries(cats).sort((a, b) => b[1] - a[1])[0][0];
    const avg = Math.round(members.reduce((s, m) => s + m.risk.score, 0) / members.length);
    const users = [...new Set(members.map(m => m.affected_users))];
    out.push({ id: out.length + 1, latitude: h.latitude, longitude: h.longitude, location: h.location, reports: members.length,
      avgScore: avg, maxScore: Math.max(...members.map(m => m.risk.score)), level: levelFor(avg), topCategory: top, users,
      hazardIds: members.map(m => m.id),
      why: `${members.length} open reports within ${radius} m; average score ${avg}. Candidate for review, not a verified accident hotspot.` });
  }
  return out.sort((a, b) => b.avgScore - a.avgScore).map((x, i) => ({ ...x, id: i + 1 }));
}
const RECS = {
  pothole: ['Prioritise road surface repair', 'Place temporary warning markers until repaired', 'Potholes cause loss of control for two-wheelers.'],
  poor_lighting: ['Assess streetlight coverage and fix failed fixtures', 'Prioritise lighting upgrades at crossings', 'Low light reduces driver reaction to pedestrians and riders.'],
  unsafe_crossing: ['Review crossing visibility and markings', 'Consider improved pedestrian crossing infrastructure', 'Poor crossings expose pedestrians to conflict with traffic.'],
  dangerous_intersection: ['Review traffic flow and sight lines', 'Consider signage or traffic-calming measures', 'Intersections concentrate conflict points.'],
  footpath: ['Clear or repair the footpath', 'Provide a safe walking alternative', 'Blocked footpaths push pedestrians onto the carriageway.'],
  missing_signs: ['Install or restore regulatory/warning signs', 'Audit nearby sign visibility', 'Missing signs remove cues for speed and priority.'],
  waterlogging: ['Inspect drainage and clear blockages', 'Mark flooded sections during rain', 'Standing water hides potholes and reduces grip.'],
  obstructed_visibility: ['Trim vegetation or relocate obstructions', 'Review parking near corners', 'Blocked sight lines delay hazard detection.'],
  other: ['Inspect the site and classify the hazard', 'Escalate to the responsible road agency', 'Unclassified hazards need field review.'],
};
function recommend(h) {
  const [action, secondary, reason] = RECS[h.category] || RECS.other;
  const priority = { Critical: 'Urgent', High: 'High', Moderate: 'Medium', Low: 'Routine' }[h.risk.level];
  return { hazard_id: h.id, problem: h.title, action, secondary, priority, reason: `${reason} Score ${h.risk.score} (${h.risk.level}).`, note: 'Suggested only; not approved or implemented by any authority.' };
}
module.exports = { CONFIG, levelFor, scoreHazard, scoreAll, hotspots, recommend, distM };
