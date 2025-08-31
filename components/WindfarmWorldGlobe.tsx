'use client';

import React, { useRef, useEffect, useState } from "react";
import Globe from "react-globe.gl";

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

export default function WindfarmWorldGlobe() {
  const globeRef = useRef<any>(null);
  const [farms, setFarms] = useState<Farm[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (globeRef.current) {
      globeRef.current.controls().autoRotate = true;
      globeRef.current.controls().autoRotateSpeed = 0.3;
    }
  }, []);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/data/windfarm_full_dataset.json');
        const raw = await res.json();
        const clean: Farm[] = (raw as any[])
          .filter(d => typeof d.lat === 'number' && typeof d.lng === 'number')
          .map(d => ({
            name: d.name ?? 'Unknown',
            capacity: Number.isFinite(d.capacity) ? d.capacity : null,
            status: d.status ?? null,
            type: d.type ?? null,
            start_year: Number.isFinite(d.start_year) ? d.start_year : null,
            lat: d.lat,
            lng: d.lng,
            country: d.country ?? null,
            owner: d.owner ?? null
          }));
        setFarms(clean);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  if (loading) {
    return <div className="w-full h-[80vh] flex items-center justify-center">Loading globe…</div>;
  }

  return (
    <div className="w-full h-[80vh]">
      <Globe
        ref={globeRef}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-dark.jpg"
        pointsData={farms}
        pointLat={(d: Farm) => d.lat}
        pointLng={(d: Farm) => d.lng}
        pointLabel={(d: Farm) => `${d.name}: ${d.capacity ?? '–'} MW`}
        pointRadius={(d: Farm) => Math.sqrt(d.capacity ?? 100) / 40}
        pointColor={() => "rgba(80,180,255,0.85)"}
      />
    </div>
  );
}
