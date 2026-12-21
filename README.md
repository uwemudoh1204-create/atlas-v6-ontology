# ATLAS V12.2 — Google Maps Places Photos Integration

This update addresses a concrete limitation of V12.1: **the GitHub Pages edition did not have direct access to Google Maps photos**. Its previous `LOAD PLACE PHOTOS` button required a separate private Python server and Google Maps API key. That is why office photographs did not automatically appear.

## What works now

- **Without a key:** select an office in GEOGRID; click **SEE REAL PHOTOS IN GOOGLE MAPS** to open Google's own place/search interface. Photographs are shown by Google Maps, not embedded in ATLAS.
- **With a browser API key:** select an office and click **LOAD GOOGLE PHOTOS INSIDE ATLAS**. A setup dialog allows you to enter a *website-restricted* Maps JavaScript API key. ATLAS loads Google's official Places library, searches for the selected firm at the reported address, and requests photo URLs using `Place.searchByText()` and `photo.getURI()`. It shows resulting place photos, Google attribution, image thumbnails and a fullscreen viewer. This works in the GitHub Pages edition **without a Python backend**, subject to key setup, quota, policies, and availability of a matching business listing.
- **With the private Python API:** the pre-existing server-side Places photo route is also supported, and a bug in postcode matching has been fixed. It now provides per-photo Google Maps links when available.
- The selected business must match the employer name, city and any provided postcode. Otherwise ATLAS refuses to show the wrong building's pictures. It does not automatically classify Photos as "interior" or "exterior" without verification.

## Enable direct Google photos on your GitHub Pages website

1. Create/sign in to a [Google Cloud project](https://console.cloud.google.com/), enable billing if required, and enable **Maps JavaScript API** and **Places API (New)**. These services may incur charges.
2. Under **Google Maps Platform → Credentials**, create a **separate browser API key**. Apply *Website / HTTP referrer* restrictions for your published ATLAS domain `https://uwemudoh1204-create.github.io/*`, and limit API access to the needed Google Maps/Places APIs. **Do not use an unrestricted secret or your server API key.**
3. Publish the V12.2 website ZIP contents to GitHub Pages. Navigate to **GEOGRID**, select **Gleeds / Oxford**, then click **LOAD GOOGLE PHOTOS INSIDE ATLAS**.
4. Paste your website-restricted browser key into the connection dialog. ATLAS uses it for that browser session only; it is **not written to source code or saved to localStorage**. The key is still exposed to the browser/network as part of the official Google Maps JS SDK, which is why restrictions are essential.
5. If Google has a matching listing with pictures, you should see them inside the gallery. Otherwise the interface explains the missing match and links to Google Maps. The images may not show the specific tenant's office interior.

**Important:** The integrated photo service is implemented, but end-to-end retrieval of the real Gleeds Oxford listing has *not* been demonstrated here because no configured Google Maps API key is available. Do not interpret this ZIP as including or guaranteeing Google photographs. The legacy manually sourced photo entries still rely on their publishers allowing remote display.

## Backend edition

1. Extract the Full-Stack ZIP and install Python.
2. Use a **separate server-restricted key** stored only in your shell/environment, and start the local service:

```bat
set GOOGLE_MAPS_API_KEY=YOUR_PRIVATE_SERVER_KEY
py server.py
```

3. Visit `http://127.0.0.1:8765/`. Clicking **LOAD GOOGLE PHOTOS INSIDE ATLAS** can call the private service without entering a browser key. For online deployment, require authentication, HTTPS and rate limits; do not expose it as an unauthenticated paid photo proxy.

## Compliance and attribution

Google photo use is governed by Google Maps Platform policies and billing/region-specific terms. Original Google author credits and links are displayed where supplied. Photo URLs are temporary and must not be cached. Google Maps photos may be user contributions and are **not proof** of a particular employer's interior. Maps Platform EEA terms may restrict presenting Places content with non-Google maps; review your billing jurisdiction before production deployment.

Official documentation:

- https://developers.google.com/maps/documentation/javascript/place-photos
- https://developers.google.com/maps/documentation/javascript/place-search
- https://developers.google.com/maps/documentation/places/web-service/policies
- https://developers.google.com/maps/api-security-best-practices

All previous graph, chat, geospatial fallback and source extraction modules remain in place.
