
"use client";

import { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

const icon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function MapEvents({
  onChange,
}: {
  onChange: (coords: Coordinates) => void;
}) {
  useMapEvents({
    click(e) {
      onChange({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng,
      });
    },
  });

  return null;
}

export default function LocationMap({
  onChange,
  value,
}: {
  onChange: (coords: Coordinates) => void;
  value: Coordinates | null;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-emerald-900/10">
      <MapContainer
        center={[27.7172, 85.324]}
        zoom={11}
        scrollWheelZoom
        className="h-[280px] w-full z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
        />

        <MapEvents onChange={onChange} />

        {value && (
          <Marker
            position={[value.latitude, value.longitude]}
            icon={icon}
            draggable
            eventHandlers={{
              dragend(e) {
                const { lat, lng } = e.target.getLatLng();

                onChange({
                  latitude: lat,
                  longitude: lng,
                });
              },
            }}
          />
        )}
      </MapContainer>
    </div>
  );
}
