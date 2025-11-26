
import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';

export function ProjectsMap({ projects }) {
  const center = projects.length
    ? [projects[0].lat ?? 0, projects[0].lng ?? 0]
    : [-25.27, 133.77];

  return (
    <div className="h-full">
      <MapContainer center={center} zoom={4} className="w-full h-full rounded-xl overflow-hidden border border-slate-200">
        <TileLayer
          attribution="&copy; OpenStreetMap"
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        {projects.map((p) => (
          <Marker key={p.code} position={[p.lat, p.lng]}>
            <Popup>
              <div className="text-xs">
                <div className="font-semibold mb-1">{p.name}</div>
                <div>Phase: {p.phase}</div>
                <div>Budget: €{p.budget_m.toFixed(1)}m</div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>
    </div>
  );
}
