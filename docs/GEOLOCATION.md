# Geolocation

The header chip shows "Enable location" until a real position exists, on the website and on the phone. The app asks for the real device position (browser Geolocation API: free, no key, HTTPS only) in three places:
the location screen after sign-in, the "Enable location" chip in the header, and the *Approximate location*
switch in Settings → Privacy. The same code runs on the website and on the phone build.

- `src/core/geo.js`: `requestLocation()`, `clearLocation()`, haversine distance, coverage check.
- The position stays in memory on the device and is never stored. The only thing sent out is a position rounded to
  about 1 km, to our own `/api/geo` (OpenStreetMap Nominatim behind it), to display a place name such as
  "Agadir, Morocco". If that lookup fails, nothing breaks: the UI just omits the name.
- `public/_headers` already allows it (`Permissions-Policy: geolocation=(self)`); no CSP change is needed.

## How distances work

The demo catalogue has no coordinates, only a distance `d` from the city centre. Each service gets a stable
point at that distance (bearing derived from its id), so the real distance is `haversine(user, service)`.
To use real data, give a service `lat` and `lng`: they take priority over the derived point.

If the user is more than `COVERAGE_KM` (50 km) from the market centre, the demo distances are kept and the
screen says "You are outside the demo area". Ranking, the "Under 2 km" filter, cards and ETAs all read `s.d`,
so they follow the real position automatically.

## Testing from another city

Open the app with `?geo=<lat>,<lng>` to simulate a position, e.g. `https://yavel-mobile.pages.dev/?geo=31.6295,-7.9811`
(Marrakech). Without the parameter the real GPS is used.

## Native app (Capacitor)

The same code works in the Capacitor WebView once the platform has the permission: add
`ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION` to the Android manifest and
`NSLocationWhenInUseUsageDescription` to `Info.plist` after `npx cap add android|ios`.
