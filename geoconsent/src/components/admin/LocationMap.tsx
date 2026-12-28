"use client";
import { MapContainer, TileLayer, Circle, CircleMarker, Popup } from "react-leaflet";
import type { Location } from "@/types/location";
export default function LocationMap({ rows }: { rows: Location[] }) {
  return (
    <MapContainer key={rows.map((r) => r.id).join()} bounds={rows.map((r) => [r.latitude, r.longitude] as [number, number])}
      boundsOptions={{ maxZoom: 15, padding: [30, 30] }} style={{ height: 380, borderRadius: 16, zIndex: 0 }}>
      <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" attribution="© OpenStreetMap contributors" />
      {rows.map((r) => (
        <div key={r.id}>
          <Circle center={[r.latitude, r.longitude]} radius={r.accuracy} />
          <CircleMarker center={[r.latitude, r.longitude]} radius={7}>
            <Popup>{r.latitude.toFixed(5)}, {r.longitude.toFixed(5)}<br />Accurate to about {Math.round(r.accuracy)} m<br />{new Date(r.consented_at).toLocaleString()}</Popup>
          </CircleMarker>
        </div>
      ))}
    </MapContainer>
  );
}
