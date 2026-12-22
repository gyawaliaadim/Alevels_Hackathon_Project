
"use client";

import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Fix Leaflet marker icons in Next.js
const markerIcon = new L.Icon({
  iconUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

export interface SelectedLocation {
  latitude: number;
  longitude: number;
}

interface LocationPickerProps {
  onSelect: (location: SelectedLocation) => void;
  initialPosition?: [number, number];
}

function LocationMarker({
  position,
  setPosition,
}: {
  position: [number, number] | null;
  setPosition: (position: [number, number]) => void;
}) {
  const map = useMap();

  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    },
  });

  return position ? (
    <Marker
      position={position}
      icon={markerIcon}
      draggable
      eventHandlers={{
        dragend(e) {
          const marker = e.target;
          const { lat, lng } = marker.getLatLng();

          setPosition([lat, lng]);
        },
      }}
    />
  ) : null;
}

export default function LocationPicker({
  onSelect,
  initialPosition = [27.7172, 85.324],
}: LocationPickerProps) {
  const [position, setPosition] =
    useState<[number, number] | null>(null);

  return (
    <div className="w-full space-y-4">
      <div className="overflow-hidden rounded-xl border">
        <MapContainer
          center={initialPosition}
          zoom={13}
          scrollWheelZoom
          style={{ height: "450px", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <LocationMarker
            position={position}
            setPosition={setPosition}
          />
        </MapContainer>
      </div>

      <p className="text-sm text-gray-500">
        Click on the map or drag the marker to choose a location.
      </p>

      {position && (
        <div className="rounded-lg border p-4 space-y-2">
          <h3 className="font-semibold">Selected Location</h3>

          <p className="text-sm">
            Latitude: {position[0].toFixed(6)}
          </p>

          <p className="text-sm">
            Longitude: {position[1].toFixed(6)}
          </p>

          <button
            onClick={() =>
              onSelect({
                latitude: position[0],
                longitude: position[1],
              })
            }
            className="rounded-lg bg-black px-5 py-2 text-white"
          >
            Confirm Location
          </button>
        </div>
      )}
    </div>
  );
}
