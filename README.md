# ATLAS V12.1 — Photo-Verified Office Map Upgrade

This is **an actual update** to the existing ATLAS V12 application. The original ontology, interactive Mind, AI chat and 38 city-level office entries are preserved.

## What changed

- Clicking an office record opens a prominent Google Maps-style gallery on the map with category tabs, thumbnails, image enlargement, keyboard navigation and source attribution.
- An office's gallery distinguishes **exterior**, **interior**, **street**, and **unclassified** pictures. No image is automatically labelled an interior without evidence.
- **Gleeds London HQ** has three externally hosted, publisher-attributed photos of the actual 58 Berners Street office. They are not bundled/downloaded; external publisher terms apply, and the image host might block them. The original project-page links remain available.
- **Gleeds Oxford** is centred on the **postcode/building's approximate position** (51.753847, -1.261032), which is more accurate than a city centroid but not a verified suite entrance. Its exact street address is confirmed by Gleeds. The panel displays an externally hosted Savills property photo showing Threeways House itself, explicitly labelled as the **building exterior, not Gleeds interior**. The panel also links to Savills/Rightmove photo galleries; these property listings do not establish what Gleeds' occupied suite looks like.
- A **Photos on Google Maps** link works without any API key; users may explore the place's own gallery and public Street View coverage there.
- The optional **Full Stack** backend now includes a `POST /api/office/photos` endpoint. With a user-provided `GOOGLE_MAPS_API_KEY` on the *private backend*, this requests matching Places photo metadata on demand without shipping the API key to the website. The match checks business name, city and postcode; mismatched place photos are refused rather than passed off as the correct office.
- Photo classification from Google Places remains UNCLASSIFIED. It is not automatically possible to tell if a photo shows this employer's interior from the API metadata alone. All results include source/author labels.
- Browser-only GitHub Pages cannot run this Python photo endpoint. Google Maps links and the verified editorial gallery are still accessible.

## Open the public website edition

1. Extract the website ZIP.
2. Open `index.html` in Chrome or Edge. Select **GEOGRID**, then filter `Gleeds` and click **Gleeds / Oxford** or **Gleeds / London**.
3. The photo drawer appears over the map. Select tabs, thumbnails, or click the large photograph to enlarge it.
4. For the exact Oxford building's publisher photographs, use the Savills or Rightmove links shown inside the panel. `Photos on Maps` opens Google's own live photo gallery.
5. To publish, upload the unzipped files into your existing GitHub Pages repository and commit. Do **not** upload the full-stack ZIP or private API keys.

## Run the private photo API

1. Extract the full-stack ZIP and install Python.
2. Set up your Google Maps Platform project with **Places API (New)** enabled, billing as required, and a restricted API key. Read the official [Place Photos API docs](https://developers.google.com/maps/documentation/places/web-service/place-photos) and [attribution policy](https://developers.google.com/maps/documentation/places/web-service/policies).
3. In Windows Command Prompt, inside the extracted folder:

```bat
set GOOGLE_MAPS_API_KEY=YOUR_PRIVATE_KEY
py server.py
```

4. Open `http://127.0.0.1:8765/` and select an office. Click **LOAD PLACE PHOTOS**. The private server calls Places, filters likely mismatches, returns temporary photo URIs, and neither writes nor caches Google photos. Charges may apply.
5. If the matched listing has no images or cannot be confidently matched, the gallery says so instead of inventing photos.

**Security:** Never copy a Places server API key into GitHub or a public HTML/JS file. For production use, secure the backend, restrict the provider key, rate-limit lookups and comply with Google's current Maps Platform terms. The provided backend is local development software, not a public production-ready proxy.

## Notes on precise coordinates

Most of the 38 historical office references have only employer-reported *city* information in the research graph. ATLAS still uses city centroids for those entries. The Gleeds Oxford building point is sourced from postcode-geography data and is explicitly marked approximate; no image or photo is claimed to prove the occupied suite.

## Original application

All original V12 features remain, including the 564 public graph objects, 571 relations, streamed AI gateway (when configured), corpus and source ingestion.

## Sources

- Gleeds official address: https://www.gleeds.com/en/contact/
- Oxford building / building-photo reference: https://search.savills.com/property-detail/gb0395l352968
- Oxford postcode geography: https://www.doogal.co.uk/ShowMap?postcode=OX1+2BJ
- Gleeds London HQ project images: https://www.makearchitects.com/projects/gleeds-fit-out-global-headquarters/
- Google Places photo documentation: https://developers.google.com/maps/documentation/places/web-service/place-photos
- Google Maps URLs (no key needed): https://developers.google.com/maps/documentation/urls/get-started
