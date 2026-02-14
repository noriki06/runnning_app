"use client";

import { useEffect, useRef } from "react";

interface MapViewProps {
  mapsApi: typeof google.maps | null;
  directionsResult: google.maps.DirectionsResult | null;
  center?: { lat: number; lng: number };
}

export default function MapView({
  mapsApi,
  directionsResult,
  center,
}: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<google.maps.Map | null>(null);
  const rendererRef = useRef<google.maps.DirectionsRenderer | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapsApi || !mapRef.current || mapInstanceRef.current) return;

    const defaultCenter = center || { lat: 35.6812, lng: 139.7671 }; // Tokyo Station

    mapInstanceRef.current = new mapsApi.Map(mapRef.current, {
      center: defaultCenter,
      zoom: 14,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: true,
      zoomControl: true,
    });

    rendererRef.current = new mapsApi.DirectionsRenderer({
      map: mapInstanceRef.current,
      suppressMarkers: false,
      polylineOptions: {
        strokeColor: "#2563eb",
        strokeWeight: 5,
        strokeOpacity: 0.8,
      },
    });
  }, [mapsApi, center]);

  // Update directions
  useEffect(() => {
    if (!rendererRef.current) return;

    if (directionsResult) {
      rendererRef.current.setDirections(directionsResult);
    } else {
      rendererRef.current.setDirections({ routes: [] } as unknown as google.maps.DirectionsResult);
    }
  }, [directionsResult]);

  return (
    <div
      ref={mapRef}
      className="w-full h-[400px] md:h-[500px] lg:h-full rounded-lg bg-gray-100"
    />
  );
}
