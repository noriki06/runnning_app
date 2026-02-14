import { importLibrary, setOptions } from "@googlemaps/js-api-loader";

let initialized = false;

function ensureInitialized() {
  if (!initialized) {
    setOptions({
      key: process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "",
      v: "weekly",
      language: "ja",
      region: "JP",
    });
    initialized = true;
  }
}

export async function loadGoogleMaps(): Promise<typeof google.maps> {
  ensureInitialized();
  await importLibrary("maps");
  await importLibrary("routes");
  await importLibrary("geocoding");
  return google.maps;
}
