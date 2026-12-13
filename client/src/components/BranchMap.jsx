import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { Building2, Users, Heart, Phone, Mail } from 'lucide-react';

// Custom Map Pin Icon
const createCustomIcon = (code) => {
  return L.divIcon({
    className: 'custom-map-marker',
    html: `<div style="background-color: #2563EB; color: white; padding: 4px 8px; border-radius: 12px; font-weight: 700; font-size: 11px; box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.2); border: 2px solid white; display: flex; align-items: center; gap: 4px; whitespace: nowrap;">
      <span>📍</span> ${code}
    </div>`,
    iconSize: [80, 30],
    iconAnchor: [40, 15]
  });
};

export default function BranchMap({ branches }) {
  const defaultCenter = [14.0, 76.0]; // Center of Karnataka region

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-slate-800 text-base flex items-center gap-2">
            <Building2 className="w-5 h-5 text-brand-600" />
            12 Orphanage Branches Network Map
          </h3>
          <p className="text-xs text-slate-500">
            Real-time geolocation coordinates and capacity across Karnataka centers
          </p>
        </div>
        <span className="text-xs font-semibold bg-brand-50 text-brand-700 px-3 py-1 rounded-full border border-brand-200">
          {branches.length} Active Centers
        </span>
      </div>

      <div className="h-96 w-full rounded-xl overflow-hidden border border-slate-200 relative z-10">
        <MapContainer
          center={defaultCenter}
          zoom={7}
          scrollWheelZoom={false}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {branches.map((b) => (
            <Marker
              key={b.id}
              position={[b.latitude || b.lat || 12.9716, b.longitude || b.lng || 77.5946]}
              icon={createCustomIcon(b.code)}
            >
              <Popup className="rounded-xl">
                <div className="p-1 max-w-xs">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-bold bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                      {b.code}
                    </span>
                    <h4 className="font-bold text-slate-800 text-sm">{b.name}</h4>
                  </div>
                  <p className="text-xs text-slate-500 mb-2">{b.address}, {b.city}</p>
                  
                  <div className="grid grid-cols-2 gap-2 text-xs bg-slate-50 p-2 rounded-lg mb-2">
                    <div>
                      <span className="text-slate-400 block text-[10px]">CHILDREN</span>
                      <strong className="text-slate-700 flex items-center gap-1">
                        <Heart className="w-3 h-3 text-rose-500 fill-rose-500" />
                        {b.currentChildren || b.children || 0} / {b.capacity || 50}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px]">STAFF</span>
                      <strong className="text-slate-700 flex items-center gap-1">
                        <Users className="w-3 h-3 text-brand-600" />
                        {b.staffCount || 5} Active
                      </strong>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-600 space-y-1">
                    <p className="flex items-center gap-1"><Phone className="w-3 h-3 text-slate-400" /> {b.phone}</p>
                    <p className="flex items-center gap-1"><Mail className="w-3 h-3 text-slate-400" /> {b.email}</p>
                  </div>
                </div>
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
