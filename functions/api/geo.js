import { HttpError, json, rateLimit, route, options } from '../../server/http.js';

export const onRequestOptions = options;

// GET /api/geo?lat=..&lng=.. -> { city, region, country } for a position (reverse geocoding, OpenStreetMap Nominatim).
// Coordinates are rounded to 2 decimals (~1 km) and nothing is stored. Answers are cacheable for a day.
export const onRequestGet = route(async ({ request }) => {
  rateLimit(request, 'geo', 30, 60_000);
  const q = new URL(request.url).searchParams;
  const lat = Number(q.get('lat')), lng = Number(q.get('lng'));
  if (!q.get('lat') || !q.get('lng') || !Number.isFinite(lat) || !Number.isFinite(lng) || Math.abs(lat) > 90 || Math.abs(lng) > 180) {
    throw new HttpError(400, 'bad_position');
  }
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&addressdetails=1&accept-language=en&lat=${lat.toFixed(2)}&lon=${lng.toFixed(2)}`;
  let res;
  try {
    res = await fetch(url, { headers: { 'user-agent': 'Yavel/1.0 (reverse geocoding for the demo app)', accept: 'application/json' } });
  } catch (e) {
    throw new HttpError(502, 'geocode_failed');
  }
  if (!res.ok) throw new HttpError(502, 'geocode_failed');
  const a = ((await res.json()) || {}).address || {};
  const city = a.city || a.town || a.village || a.municipality || a.county || a.state || '';
  if (!city) throw new HttpError(404, 'place_not_found');
  return json({ city, region: a.state || '', country: a.country || '' }, 200, { 'cache-control': 'public, max-age=86400' });
});
