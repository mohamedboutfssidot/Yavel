// core/geo.js: real device location (free, no API key) and distance maths.
//
// - Position comes from the browser Geolocation API (HTTPS only; Cloudflare Pages is HTTPS).
// - The position never leaves the device: it is kept in memory, never stored or sent to /api.
// - The demo catalogue has no coordinates, only a distance `d` from the city centre. Each service
//   gets a stable pseudo-position around the centre (same distance, bearing derived from its id),
//   so the real distance = haversine(user, service). A service with its own `lat`/`lng` uses them.
// - Outside the covered area (COVERAGE_KM around the market centre) the demo distances are kept
//   and the UI says so, instead of showing "250 km" for every service.
// - Testing from anywhere: open the app with ?geo=31.6295,-7.9811 to simulate a position.
import {MARKET_ID, S} from './market.js';

const CENTERS = {
  ma: {lat: 31.6340, lng: -8.0120},   // Guéliz, Marrakech
  us: {lat: 37.7749, lng: -122.4194}, // San Francisco
};
export const CENTER = CENTERS[MARKET_ID] || CENTERS.ma;
export const COVERAGE_KM = 50;
// The US market displays miles, every other market kilometres.
export const UNIT = MARKET_ID === 'us' ? 0.621371 : 1;

// status: idle | finding | found | far | denied | unavailable
export const GEO = {status: 'idle', pos: null, km: null, sim: false, n: 0, place: null};

const rad = x => (x * Math.PI) / 180;
const deg = x => (x * 180) / Math.PI;

export function distKm(a, b) {
  const dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.min(1, Math.sqrt(h)));
}

export function destPoint(c, bearingDeg, km) {
  const R = 6371, br = rad(bearingDeg), d = km / R, la1 = rad(c.lat), lo1 = rad(c.lng);
  const la2 = Math.asin(Math.sin(la1) * Math.cos(d) + Math.cos(la1) * Math.sin(d) * Math.cos(br));
  const lo2 = lo1 + Math.atan2(Math.sin(br) * Math.sin(d) * Math.cos(la1), Math.cos(d) - Math.sin(la1) * Math.sin(la2));
  return {lat: deg(la2), lng: deg(lo2)};
}

const hasXY = s => s.lat != null && s.lng != null && isFinite(+s.lat) && isFinite(+s.lng);

// Position of a service: its own coordinates, or a stable point at its demo distance from the centre.
export function svcPos(s) {
  if (hasXY(s)) return {lat: +s.lat, lng: +s.lng};
  return destPoint(CENTER, (s.id * 137.508) % 360, Math.max(0.05, s.d0 / UNIT));
}

// Replaces every service distance by the real one (in the market unit, 1 decimal).
export function applyDistances(pos) {
  for (const s of S) {
    if (s.d0 === undefined) s.d0 = s.d;
    s.d = Math.max(0.1, +(distKm(pos, svcPos(s)) * UNIT).toFixed(1));
  }
  GEO.n = S.length;
}

export function restoreDistances() {
  for (const s of S) if (s.d0 !== undefined) s.d = s.d0;
  GEO.n = 0;
}

// Services created after the position was found (generator, user listings) get their distance too.
export function geoSync() {
  if (GEO.status === 'found' && GEO.pos && GEO.n !== S.length) applyDistances(GEO.pos);
}

// ?geo=lat,lng simulates a position (for testing from another city).
function simPos() {
  try {
    const m = /[?&]geo=(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/.exec(location.search);
    if (!m) return null;
    const lat = +m[1], lng = +m[2];
    return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? {lat, lng, acc: 0} : null;
  } catch (e) { return null; }
}

function settle(pos, sim) {
  GEO.pos = pos;
  GEO.sim = !!sim;
  GEO.km = distKm(pos, CENTER);
  if (GEO.km <= COVERAGE_KM) { applyDistances(pos); GEO.status = 'found'; }
  else { restoreDistances(); GEO.status = 'far'; }
  return GEO.status;
}

// Asks for the real position. Resolves with the final status (never rejects).
export function requestLocation() {
  GEO.status = 'finding';
  GEO.place = null;
  const sim = simPos();
  return new Promise(resolve => {
    if (sim) return resolve(settle(sim, true));
    if (typeof navigator === 'undefined' || !navigator.geolocation) { GEO.status = 'unavailable'; return resolve(GEO.status); }
    navigator.geolocation.getCurrentPosition(
      p => resolve(settle({lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy}, false)),
      e => { GEO.status = e && e.code === 1 ? 'denied' : 'unavailable'; resolve(GEO.status); },
      {enableHighAccuracy: true, timeout: 10000, maximumAge: 60000}
    );
  });
}

// Turns location off: demo distances come back and the position is forgotten.
export function clearLocation() {
  restoreDistances();
  GEO.status = 'idle';
  GEO.pos = null;
  GEO.km = null;
  GEO.sim = false;
  GEO.place = null;
}

// Readable place name ("Agadir, Morocco") for the detected position. Only coordinates rounded to ~1 km are
// sent, to our own /api/geo (OpenStreetMap Nominatim behind it). Never throws; the UI falls back silently.
export function lookupPlace() {
  const p = GEO.pos;
  if (!p || typeof fetch !== 'function') return Promise.resolve(null);
  return fetch(`/api/geo?lat=${p.lat.toFixed(2)}&lng=${p.lng.toFixed(2)}`)
    .then(r => (r.ok ? r.json() : null))
    .then(j => {
      if (j && j.city && GEO.pos === p) GEO.place = j.country ? `${j.city}, ${j.country}` : j.city;
      return GEO.place;
    })
    .catch(() => null);
}
