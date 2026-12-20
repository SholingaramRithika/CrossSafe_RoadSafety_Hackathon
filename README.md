# CrossSafe — Making Every Road Safer Through Intelligent Risk Awareness
IIT Madras Road Safety Innovation Challenge 2027 · Theme 2: Protecting Two-Wheeler Riders and Pedestrians

## 1. Theme and problem
Two-wheeler riders and pedestrians are exposed to potholes, dark crossings, blind junctions and blocked footpaths. These hazards are reported informally and are hard to prioritise.

## 2. Solution overview
CrossSafe lets people report hazards, scores each with an explainable rule-based engine, maps them, groups nearby reports into hotspots, suggests actions, and gives authorities a console to track status.
It does NOT predict crashes. The score is a prototype prioritisation aid that needs calibration with real field and crash data.

## 3. How it works
Report → stored in `data/hazards.json` → `src/risk.js` scores (severity 40 + vulnerability 15 + visibility 15 + environment 10 + nearby-report frequency 20; levels Low ≤30, Moderate ≤60, High ≤80, Critical >80; thresholds in `CONFIG`) → map, hotspots (open reports within 200 m), recommendations and analytics → admin review.

## 4. Setup and run (Windows)
Requires Node.js 18+ (nodejs.org).
```
cd CrossSafe
npm install
npm run seed      (optional: resets demo data)
npm start
```
Open http://localhost:3000. The admin passcode is printed in the terminal (or set `ADMIN_PASSCODE` in the environment; see `.env.example`).
Tests: `npm test`. The map needs internet for OpenStreetMap tiles and Leaflet (loaded from unpkg); without it a fallback message appears.

## 5. Data and components
- `src/risk.js` scoring, hotspots, recommendations · `src/server.js` API · `src/seed.js` 20 SYNTHETIC records around Coimbatore (not real incidents).
- `public/` multi-page client (routes `/`, `/about`, `/features`, `/how-it-works`, `/contact`, `/dashboard`, `/map`, `/report`, `/analytics`, `/hotspots`, `/recommendations`, `/admin`, custom 404).

## 6. Results
Automated tests: 6 passing (5 risk-engine unit tests, 1 API test covering all routes, validation, persistence, admin auth). No field results exist yet; no impact is claimed.

## 7. Demo and pitch links
- Demo video (≤2 min): **[ADD GOOGLE DRIVE LINK]**
- Pitch deck: **[ADD GOOGLE DRIVE LINK]**

## 8. Team
**Team RoadSight**
- S Rithika Sri: [add role]
- Snigdha Surabhi: [add role]

## Known limitations
- Storage is a JSON file (not SQLite/Supabase); fine for a demo, not for concurrent production use.
- Frontend is plain JavaScript, Express and hand-built CSS bar charts, not Next.js/React/Recharts.
- No photo upload. Demo admin passcode is not production security.
- Not yet checked in a real browser or on mobile by the author of this build.
