'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Popup, CircleMarker } from 'react-leaflet';

type RawFarm = {
  name?: string;
  capacity?: number | string | null;
  status?: string | null;
  type?: string | null;
  start_year?: number | string | null;
  lat?: number | string | null;
  lng?: number | string | null;
  country?: string | null;
  owner?: string | null;
};

type Farm = {
  name: string;
  capacity: number | null;
  status: string | null;
  type: string | null;
  start_year: number | null;
  lat: number;
  lng: number;
  country: string | null;
  owner: string | null;
};

export default function WindfarmWorldMap() {
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        setError(null);
        const res = await fetch('/data/windfarm_full_dataset.json', { cache: 'no-store' });
        if (!res.ok) throw new Error(`Fetch failed: ${res.status} ${res.statusText}`);
        const raw: RawFarm[] = await res.json();

        // Coerce numbers and filter invalid coords
        const cleaned: Farm[] = raw
          .map((d) => {
            const lat = typeof d.lat === 'string' ? Number(d.lat) : (d.lat as number);
            const lng = typeof d.lng === 'string' ? Number(d.lng) : (d.lng as number);
            const capacity =
              typeof d.capacity === 'string' ? Number(d.capacity) :
              (Number.isFinite(d.capacity as number) ? (d.capacity as number) : null);
            const start_year =
              typeof d.start_year === 'string' ? Number(d.start_year) :
              (Number.isFinite(d.start_year as number) ? (d.start_year as number) : null);

            return {
              name: d.name || 'Unknown',
              capacity: Number.isFinite(capacity as number) ? (capacity as number) : null,
              status: d.status ?? null,
              type: d.type ?? null,
              start_year: Number.isFinite(start_year as number) ? (start_year as number) : null,
              lat,
              lng,
              country: d.country ?? null,
              owner: d.owner ?? null
            };
          })
          .filter((d) => Number.isFinite(d.lat) && Number.isFinite(d.lng));

        // Optional: limit for performance during testing
        const limited = cleaned.slice(0, 2000);

        console.log('[WindMap] raw:', raw.length, 'cleaned:', cleaned.length, 'rendering:', limited.length);
        setFarms(limited);
      } catch (e: any) {
        console.error(e);
        setError(String(e?.message || e));
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <div className="w-full h-[80vh] flex items-center justify-center">Loading map…</div>;
  }
  if (error) {
    return <div className="w-full h-[80vh] flex items-center justify-center text-red-400">Error: {error}</div>;
  }
  if (farms.length === 0) {
    return <div className="w-full h-[80vh] flex items-center justify-center">No farms to show (check console)</div>;
  }

  return (
    <div className="w-full h-[80vh]">
      <MapContainer center={[20, 0]} zoom={2} style={{ height: '100%', width: '100%' }}>
        <TileLayer
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; OpenStreetMap contributors'
        />
        {farms.map((f, i) => (
          <CircleMarker
            key={`${f.name}-${i}-${f.lat}-${f.lng}`}
            center={[f.lat, f.lng]}
            radius={3}
            pathOptions={{ color: '#3bb2ff', fillOpacity: 0.8 }}
          >
            <Popup>
              <strong>{f.name}</strong><br />
              {f.capacity ?? '–'} MW • {f.type ?? '–'}<br />
              {f.status ?? '–'} • {f.country ?? '–'}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
