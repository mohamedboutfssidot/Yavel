# Photos

Files live in `src/assets/photos/` and are mapped in `src/assets/photos.js`:
- `cat-*`, `svc-*`, `gal-*`: one shared photo per category (cover, card, gallery)
- `prod-*`: one photo per demo product
- `svc-<name>`: **19 dedicated photos**, one per demo service, reused for the equivalent service of the other market through `window.YSA`

Specs for new photos: WebP, 3:2 (1200×800 recommended), ≤ 120 KB, no logo, no text, no identifiable face, natural light.

## Dedicated service photos (Morocco → San Francisco)

QuickRide Taxi → Bay Ride Taxi · CityBus Express → Muni Express Shuttle · Burger Palace → Burger Barn · La Table de Zaid → Mission Table ·
Atlas Hotel & Spa → Golden Gate Suites · Sahara Trek → Redwood Trek Tours · Le Jardin Secret → The Garden Kitchen · Riad Lalla → Marina Guesthouse ·
Palais Najma → Nob Hill Palace · Pharmacie Centrale → Mission Pharmacy · Clinique Al Madina → Mission Care Clinic ·
Cabinet Dentaire Lahlou → Sunset Care Clinic · Souk Select → Corner Goods · Hammam Riad Bleu → Fog City Spa ·
Cinéma Palace Rif → Presidio Cinema · Atlas Escape Games → Presidio Escape Rooms · Dar Services Plus → Bay Fix-It Pros ·
Atlas Plomberie Express → Bay Plumbing · Clean & Shine Marrakech → Bay Cleaning

## To replace before a public launch
- **Burger** (`svc-burger-palace`): visible stock-site watermark.
- **Taxi** (`svc-quickride-taxi`): New York yellow cab, not a Marrakech petit taxi.
- **Bus** (`svc-citybus-express`): Toronto transit bus.
- **Pharmacy** (`svc-pharmacie-centrale`): sign reads "PHARMACIE DU MONDE", 300×226 px.
- **Cinema** (`svc-cinema-palace-rif`): 450×300 px, blurry at full width.
- Photos that look Moroccan are reused for San Francisco (tajine, riad patio, camels, souk lanterns, blue tadelakt, French pharmacy sign): swap them for local ones.
- **Missing**: a hair salon photo (Salon Lalla Coiffure in Morocco; no dedicated photo in San Francisco).
- Confirm that every photo may be used commercially and keep the licence/source in this file.
