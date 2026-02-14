import { CourseInput, CourseResult, Purpose, PURPOSE_LABELS } from "@/types";

export async function geocodeLocation(
  geocoder: google.maps.Geocoder,
  location: string
): Promise<google.maps.LatLng> {
  const result = await geocoder.geocode({ address: location });
  if (result.results.length === 0) {
    throw new Error("場所が見つかりませんでした");
  }
  return result.results[0].geometry.location;
}

function generateLoopWaypoints(
  center: google.maps.LatLng,
  distanceKm: number,
  purpose: Purpose
): google.maps.LatLng[] {
  // Approximate radius for the loop (circumference = distance)
  // circumference = 2 * pi * r, so r = distance / (2 * pi)
  const radiusKm = distanceKm / (2 * Math.PI);
  const radiusDeg = radiusKm / 111; // ~111km per degree

  const pointCount = purpose === "speed" ? 4 : 6;
  const waypoints: google.maps.LatLng[] = [];

  // Offset angle based on purpose for variety
  const offsetAngle = getAngleOffset(purpose);

  for (let i = 0; i < pointCount; i++) {
    const angle = offsetAngle + (2 * Math.PI * i) / pointCount;
    const lat = center.lat() + radiusDeg * Math.sin(angle);
    const lng =
      center.lng() +
      (radiusDeg * Math.cos(angle)) / Math.cos((center.lat() * Math.PI) / 180);
    waypoints.push(new google.maps.LatLng(lat, lng));
  }

  return waypoints;
}

function generateOneWayWaypoints(
  start: google.maps.LatLng,
  distanceKm: number,
  purpose: Purpose
): google.maps.LatLng[] {
  const halfDistKm = distanceKm / 2;
  const distDeg = halfDistKm / 111;

  const bearing = getBearing(purpose);
  const waypoints: google.maps.LatLng[] = [];
  const steps = 3;

  for (let i = 1; i <= steps; i++) {
    const fraction = i / steps;
    const lat = start.lat() + distDeg * Math.sin(bearing) * fraction;
    const lng =
      start.lng() +
      (distDeg * Math.cos(bearing) * fraction) /
        Math.cos((start.lat() * Math.PI) / 180);
    waypoints.push(new google.maps.LatLng(lat, lng));
  }

  return waypoints;
}

function getAngleOffset(purpose: Purpose): number {
  switch (purpose) {
    case "fat_burn":
      return 0;
    case "speed":
      return Math.PI / 4;
    case "scenic":
      return Math.PI / 6;
    case "hill":
      return Math.PI / 3;
    default:
      return 0;
  }
}

function getBearing(purpose: Purpose): number {
  switch (purpose) {
    case "fat_burn":
      return Math.PI / 2; // East
    case "speed":
      return 0; // North
    case "scenic":
      return Math.PI / 4; // Northeast
    case "hill":
      return (3 * Math.PI) / 4; // Northwest
    default:
      return 0;
  }
}

function buildDescription(input: CourseInput, distanceM: number, durationS: number): string {
  const distKm = (distanceM / 1000).toFixed(1);
  const durationMin = Math.round(durationS / 60);
  const purposeLabel = PURPOSE_LABELS[input.purpose];
  const courseType = input.isLoop ? "周回" : "片道";

  const purposeDescriptions: Record<Purpose, string> = {
    fat_burn: "平坦で走りやすいルートです。一定ペースでの脂肪燃焼に最適です。",
    speed: "直線的なルートでスピード練習に向いています。",
    scenic: "景色を楽しめるルートです。リフレッシュしながら走れます。",
    hill: "アップダウンのあるルートで脚力強化に効果的です。",
  };

  return `【${purposeLabel}】${courseType}コース（${distKm}km / 約${durationMin}分）\n${purposeDescriptions[input.purpose]}`;
}

export async function generateRoute(
  input: CourseInput,
  maps: typeof google.maps
): Promise<CourseResult> {
  const geocoder = new maps.Geocoder();
  const directionsService = new maps.DirectionsService();

  const origin = await geocodeLocation(geocoder, input.location);

  let waypoints: google.maps.LatLng[];
  let destination: google.maps.LatLng;

  if (input.isLoop) {
    waypoints = generateLoopWaypoints(origin, input.distance, input.purpose);
    destination = origin;
  } else {
    waypoints = generateOneWayWaypoints(origin, input.distance, input.purpose);
    destination = waypoints[waypoints.length - 1];
    waypoints = waypoints.slice(0, -1);
  }

  const travelMode = maps.TravelMode.WALKING;

  const result = await directionsService.route({
    origin,
    destination,
    waypoints: waypoints.map((wp) => ({
      location: wp,
      stopover: false,
    })),
    travelMode,
    optimizeWaypoints: false,
    avoidHighways: input.purpose === "fat_burn",
  });

  if (!result.routes || result.routes.length === 0) {
    throw new Error("ルートが見つかりませんでした");
  }

  const route = result.routes[0];
  let totalDistance = 0;
  let totalDuration = 0;
  for (const leg of route.legs) {
    totalDistance += leg.distance?.value || 0;
    totalDuration += leg.duration?.value || 0;
  }

  const description = buildDescription(input, totalDistance, totalDuration);

  return {
    route: result,
    distance: totalDistance,
    duration: totalDuration,
    description,
  };
}
