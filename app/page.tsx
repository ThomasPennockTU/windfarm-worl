'use client';

import { useState } from 'react';
import WindfarmWorldGlobe from '@/components/WindfarmWorldGlobe';
import WindfarmWorldMap from '@/components/WindfarmWorldMap';

export default function Home() {
  const [view, setView] = useState<'globe' | 'map'>('globe');

  return (
    <main className="min-h-screen bg-slate-900 text-white flex flex-col items-center justify-start p-4">
      <div className="mb-4">
        <button
          onClick={() => setView(view === 'globe' ? 'map' : 'globe')}
          className="bg-blue-600 text-white px-4 py-2 rounded"
        >
          {view === 'globe' ? 'Switch to 2D map' : 'Switch to 3D globe'}
        </button>
      </div>
      {view === 'globe' ? <WindfarmWorldGlobe /> : <WindfarmWorldMap />}
    </main>
  );
}
