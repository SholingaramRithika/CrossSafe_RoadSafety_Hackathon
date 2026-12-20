// SYNTHETIC DEMONSTRATION DATA around Coimbatore, India. Not verified incidents.
const C = [
 ['pothole','Deep pothole near signal','Trichy Rd, Singanallur',10.9996,77.0286,'high','two_wheeler','Under Review'],
 ['pothole','Cluster of potholes on service lane','Trichy Rd, Singanallur',10.9999,77.0290,'medium','two_wheeler','Submitted'],
 ['poor_lighting','Streetlights not working at bus stop','Trichy Rd, Singanallur',10.9993,77.0283,'high','both','Action Required'],
 ['unsafe_crossing','No zebra crossing near market','Trichy Rd, Singanallur',10.9998,77.0281,'critical','pedestrians','Submitted'],
 ['dangerous_intersection','Blind junction, fast turning traffic','Avinashi Rd x Lakshmi Mills',11.0168,76.9969,'critical','both','Action Required'],
 ['obstructed_visibility','Parked vehicles block sight line','Avinashi Rd x Lakshmi Mills',11.0171,76.9972,'medium','pedestrians','Submitted'],
 ['unsafe_crossing','Faded crossing markings','Avinashi Rd x Lakshmi Mills',11.0166,76.9966,'high','pedestrians','Under Review'],
 ['footpath','Footpath blocked by vendors','Gandhipuram Bus Stand',11.0183,76.9669,'medium','pedestrians','Submitted'],
 ['footpath','Broken footpath slabs','Gandhipuram Bus Stand',11.0186,76.9672,'high','pedestrians','Submitted'],
 ['poor_lighting','Dark underpass','Gandhipuram Bus Stand',11.0180,76.9665,'high','both','Submitted'],
 ['missing_signs','Speed-limit sign missing near school','Peelamedu, near college',11.0261,77.0017,'medium','both','Resolved'],
 ['unsafe_crossing','Crossing hidden behind bend','Peelamedu, near college',11.0264,77.0020,'high','pedestrians','Under Review'],
 ['waterlogging','Waterlogging after rain hides potholes','Ukkadam Rd',10.9884,76.9622,'high','two_wheeler','Action Required'],
 ['waterlogging','Drain overflow on road edge','Ukkadam Rd',10.9887,76.9625,'medium','both','Submitted'],
 ['pothole','Large pothole at junction','Race Course Rd',10.9985,76.9731,'medium','two_wheeler','Resolved'],
 ['dangerous_intersection','Unsignalled four-way junction','Saravanampatti Main Rd',11.0790,76.9990,'high','both','Submitted'],
 ['poor_lighting','Dim lighting at crossing','Saravanampatti Main Rd',11.0793,76.9993,'medium','pedestrians','Submitted'],
 ['other','Loose gravel on curve','Marudhamalai Rd',11.0460,76.9360,'medium','two_wheeler','Submitted'],
 ['pothole','Edge breakage on flyover approach','Ganapathy Main Rd',11.0480,76.9780,'low','two_wheeler','Resolved'],
 ['missing_signs','No pedestrian-crossing sign','Podanur Rd',10.9640,76.9930,'low','pedestrians','Submitted'],
];
module.exports = () => C.map((c, i) => ({ id: i + 1, category: c[0], title: c[1], description: 'Synthetic demonstration record.', location: c[2],
  latitude: c[3], longitude: c[4], severity: c[5], affected_users: c[6], status: c[7], demo: true,
  created_at: new Date(Date.now() - (i * 2.3 + 1) * 864e5).toISOString(), updated_at: new Date().toISOString(), notes: [] }));
if (require.main === module) { const fs = require('fs'); fs.mkdirSync('data', { recursive: true }); fs.writeFileSync('data/hazards.json', JSON.stringify(module.exports(), null, 2)); console.log('Seeded data/hazards.json'); }
