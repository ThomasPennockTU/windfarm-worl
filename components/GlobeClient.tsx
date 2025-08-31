'use client';

import dynamic from "next/dynamic";

const WindfarmWorldGlobe = dynamic(() => import("./WindfarmWorldGlobe"), {
  ssr: false,
});

export default function GlobeClient() {
  return <WindfarmWorldGlobe />;
}
