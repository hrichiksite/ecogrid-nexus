"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import maplibregl from 'maplibre-gl';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useTheme } from "next-themes";
import {
  MapPin,
  ZoomIn,
  ZoomOut,
  Layers,
  Wind,
  Droplets,
  Thermometer,
  Leaf,
  AlertTriangle,
  Eye,
} from "lucide-react";

const defaultLayers = [
  { name: "Carbon Emissions", key: "co2", icon: Wind, color: "text-red-500 dark:text-red-400", active: true },
  { name: "Water Quality", key: "water", icon: Droplets, color: "text-blue-500 dark:text-blue-400", active: true },
  { name: "Temperature", key: "temp", icon: Thermometer, color: "text-orange-500 dark:text-orange-400", active: true },
  { name: "Green Coverage", key: "green", icon: Leaf, color: "text-green-500 dark:text-green-400", active: false },
  { name: "Pollution Hotspots", key: "pollution", icon: AlertTriangle, color: "text-amber-500 dark:text-amber-400", active: false },
];

const regionData = [
  {
    name: "Kolkata Core",
    co2: 45.8,
    temp: 32,
    quality: "Poor",
    coordinates: [88.3639, 22.5726],
    mapPosition: { x: 410, y: 185 },
  },
  {
    name: "New Town Suburb",
    co2: 28.3,
    temp: 29,
    quality: "Fair",
    coordinates: [88.4633, 22.5898],
    mapPosition: { x: 565, y: 125 },
  },
  {
    name: "Howrah Industrial",
    co2: 62.4,
    temp: 35,
    quality: "Poor",
    coordinates: [88.2636, 22.5958],
    mapPosition: { x: 255, y: 210 },
  },
  {
    name: "Sundarbans Reserve",
    co2: 12.1,
    temp: 25,
    quality: "Good",
    coordinates: [88.6500, 22.1000],
    mapPosition: { x: 500, y: 275 },
  },
  {
    name: "Haldia Port",
    co2: 18.9,
    temp: 27,
    quality: "Good",
    coordinates: [88.0673, 22.0315],
    mapPosition: { x: 175, y: 310 },
  },
];

export default function ClimateMapPage() {
  const { resolvedTheme } = useTheme();
  const [activeLayers, setActiveLayers] = useState(defaultLayers);
  const mapContainer = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  // Use refs to persist view state across theme switches (centered in West Bengal, India)
  const currentCenter = useRef<[number, number]>([88.3639, 22.5726]);
  const currentZoom = useRef<number>(9.5);


  const layerToggle = (key: string) => {
    setActiveLayers((current) =>
      current.map((layer) =>
        layer.key === key ? { ...layer, active: !layer.active } : layer
      )
    );
  };

  const markers = useMemo(
    () =>
      regionData.map((region) => ({
        ...region,
        color: region.co2 > 50 ? "#ef4444" : region.co2 > 30 ? "#f97316" : "#10b981",
      })),
    []
  );

  useEffect(() => {
    if (!mapContainer.current) return;

    const styleUrl = resolvedTheme === "dark"
      ? "https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
      : "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json";

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: styleUrl,
      center: currentCenter.current,
      zoom: currentZoom.current,
    });

    mapRef.current = map;

    // Track movement to preserve position across theme switches
    map.on("moveend", () => {
      const c = map.getCenter();
      currentCenter.current = [c.lng, c.lat];
    });

    map.on("zoomend", () => {
      currentZoom.current = map.getZoom();
    });

    map.on("load", () => {
      map.addSource("regions", {
        type: "geojson",
        data: {
          type: "FeatureCollection",
          features: markers.map((region) => ({
            type: "Feature",
            geometry: {
              type: "Point",
              coordinates: region.coordinates,
            },
            properties: {
              name: region.name,
              co2: region.co2,
              temp: region.temp,
              quality: region.quality,
              color: region.color,
            },
          })),
        },
      });

      if (!map.getLayer("region-circles")) {
        map.addLayer({
          id: "region-circles",
          type: "circle",
          source: "regions",
          paint: {
            "circle-color": ["get", "color"],
            "circle-radius": [
              "interpolate",
              ["linear"],
              ["get", "co2"],
              10,
              8,
              60,
              24,
            ],
            "circle-opacity": 0.65,
            "circle-stroke-color": resolvedTheme === "dark" ? "#ffffff" : "#000000",
            "circle-stroke-width": 1.5,
          },
        });
      }

      map.on("click", "region-circles", (event) => {
        const feature = event.features?.[0];
        if (!feature?.properties) return;
        const properties = feature.properties as Record<string, string>;
        const coords = (feature.geometry as any).coordinates as [number, number];

        new maplibregl.Popup({ offset: 15 })
          .setLngLat(coords)
          .setHTML(
            `<div style="font-family: sans-serif; font-size: 13px; line-height: 1.4;">
              <strong style="font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; display: block; border-bottom: 2px solid var(--border); margin-bottom: 6px; padding-bottom: 2px;">${properties.name}</strong>
              <div style="font-weight: 600;">
                <div>CO₂: <span style="color: #ef4444;">${properties.co2} ppm</span></div>
                <div>Temp: <span style="color: #f97316;">${properties.temp}°C</span></div>
                <div>Quality: <span style="color: #10b981;">${properties.quality}</span></div>
              </div>
            </div>`
          )
          .addTo(map);
      });

      map.on("mouseenter", "region-circles", () => {
        map.getCanvas().style.cursor = "pointer";
      });

      map.on("mouseleave", "region-circles", () => {
        map.getCanvas().style.cursor = "";
      });
    });

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [markers, resolvedTheme]);

  const handleZoomIn = () => {
    if (!mapRef.current) return;
    const nextZoom = Math.min(mapRef.current.getZoom() + 1, 16);
    mapRef.current.zoomTo(nextZoom);
    currentZoom.current = nextZoom;
  };

  const handleZoomOut = () => {
    if (!mapRef.current) return;
    const nextZoom = Math.max(mapRef.current.getZoom() - 1, 4);
    mapRef.current.zoomTo(nextZoom);
    currentZoom.current = nextZoom;
  };

  const resetView = () => {
    if (!mapRef.current) return;
    mapRef.current.flyTo({ center: [88.3639, 22.5726], zoom: 9.5 });
    currentCenter.current = [88.3639, 22.5726];
    currentZoom.current = 9.5;
  };

  return (
    <div className="page-shell space-y-6">
      <div className="page-header">
        <div>
          <h1 className="page-title">Climate Live Map</h1>
          <p className="page-subtitle">Real-time environmental data visualization and monitoring</p>
        </div>
        <Badge className="neo-badge bg-emerald-400 text-black border-2 border-black dark:border-white">
          Real-time Data
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <Card className="neo-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-black dark:text-white flex items-center text-sm font-bold uppercase tracking-wider">
                <Layers className="h-4 w-4 mr-2" />
                Map Layers
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {activeLayers.map((layer) => {
                const Icon = layer.icon;
                return (
                  <button
                    key={layer.key}
                    type="button"
                    onClick={() => layerToggle(layer.key)}
                    className="flex w-full items-center space-x-2 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800/50 transition cursor-pointer text-left"
                  >
                    <span className="inline-flex h-4 w-4 items-center justify-center rounded-sm border-2 border-black dark:border-white bg-slate-200 dark:bg-slate-900 text-xs font-bold text-black dark:text-white">
                      {layer.active ? "✓" : ""}
                    </span>
                    <Icon className={`h-4 w-4 ${layer.color}`} />
                    <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{layer.name}</span>
                  </button>
                );
              })}
            </CardContent>
          </Card>

          <Card className="neo-card">
            <CardHeader className="pb-3">
              <CardTitle className="text-black dark:text-white text-sm font-bold uppercase tracking-wider">Controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2.5">
              <Button onClick={handleZoomIn} className="w-full neo-btn bg-[var(--primary)] text-black justify-start hover:bg-yellow-400">
                <ZoomIn className="h-4 w-4 mr-2" />
                Zoom In
              </Button>
              <Button onClick={handleZoomOut} className="w-full neo-btn bg-slate-200 dark:bg-slate-800 text-black dark:text-white justify-start hover:bg-slate-300 dark:hover:bg-slate-700">
                <ZoomOut className="h-4 w-4 mr-2" />
                Zoom Out
              </Button>
              <Button onClick={resetView} className="w-full neo-btn bg-slate-200 dark:bg-slate-800 text-black dark:text-white justify-start hover:bg-slate-300 dark:hover:bg-slate-700">
                <Eye className="h-4 w-4 mr-2" />
                Reset View
              </Button>
            </CardContent>
          </Card>
        </div>

        <div className="lg:col-span-3 space-y-6">
          {/* Map Container */}
          <Card className="neo-card overflow-hidden">
            <CardContent className="p-0">
              <div ref={mapContainer} className="relative w-full h-[28rem]" />
            </CardContent>
          </Card>

          {/* Regional visualization */}
          <div className="relative w-full h-[28rem] overflow-hidden neo-card">
            <svg className="w-full h-full" viewBox="0 0 800 450" preserveAspectRatio="xMidYMid slice">
              {/* Backgrounds */}
              <defs>
                <radialGradient id="mapGradientDark" cx="48%" cy="45%">
                  <stop offset="0%" stopColor="#14532d" stopOpacity="0.28" />
                  <stop offset="55%" stopColor="#0f172a" stopOpacity="0.82" />
                  <stop offset="100%" stopColor="#020617" stopOpacity="1" />
                </radialGradient>
                <radialGradient id="mapGradientLight" cx="48%" cy="45%">
                  <stop offset="0%" stopColor="#dcfce7" stopOpacity="0.6" />
                  <stop offset="55%" stopColor="#f5f5f4" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#fdfbf7" stopOpacity="1" />
                </radialGradient>
              </defs>
              <rect width="800" height="450" fill="url(#mapGradientLight)" className="dark:hidden" />
              <rect width="800" height="450" fill="url(#mapGradientDark)" className="hidden dark:block" />

              {/* Grid lines */}
              <g className="stroke-slate-900/[0.06] dark:stroke-slate-100/[0.08]" strokeWidth="1">
                {Array.from({ length: 9 }).map((_, i) => (
                  <line
                    key={`v-${i}`}
                    x1={i * 100}
                    y1="0"
                    x2={i * 100}
                    y2="450"
                  />
                ))}
                {Array.from({ length: 5 }).map((_, i) => (
                  <line
                    key={`h-${i}`}
                    x1="0"
                    y1={i * 90}
                    x2="800"
                    y2={i * 90}
                  />
                ))}
              </g>

              {/* Island overlay mapping */}
              <path
                d="M120 330 C190 255 205 185 300 172 C375 160 420 96 510 118 C600 140 650 190 690 265 C620 330 530 365 430 350 C330 334 225 365 120 330 Z"
                className="fill-teal-500/10 dark:fill-teal-500/20 stroke-teal-500/30 dark:stroke-sky-400/25"
                strokeWidth="2"
              />
              <path
                d="M165 298 C245 258 300 265 370 218 C445 166 520 186 635 245"
                fill="none"
                className="stroke-sky-500/20 dark:stroke-sky-400/25"
                strokeLinecap="round"
                strokeWidth="10"
              />

              {/* Region markers with data visualization */}
              {markers.map((region, idx) => {
                const xOffset = region.mapPosition.x;
                const yOffset = region.mapPosition.y;
                const radius = Math.max(8, (region.co2 / 60) * 25);
                const calloutWidth = 132;
                const calloutHeight = 42;
                const calloutX = Math.min(
                  652,
                  Math.max(16, xOffset + (xOffset > 470 ? -radius - calloutWidth - 14 : radius + 14))
                );
                const calloutY = Math.min(392, Math.max(64, yOffset - calloutHeight / 2));
                const lineStartX = xOffset + (calloutX > xOffset ? radius : -radius);
                const lineEndX = calloutX > xOffset ? calloutX : calloutX + calloutWidth;
                const lineY = calloutY + calloutHeight / 2;

                return (
                  <g key={idx}>
                    {/* Glow effect */}
                    <circle
                      cx={xOffset}
                      cy={yOffset}
                      r={radius + 4}
                      fill={region.color}
                      opacity="0.15"
                    />
                    {/* Main marker */}
                    <circle
                      cx={xOffset}
                      cy={yOffset}
                      r={radius}
                      fill={region.color}
                      opacity="0.75"
                      strokeWidth="2"
                      className="stroke-black dark:stroke-white"
                    />
                    {/* Center dot */}
                    <circle
                      cx={xOffset}
                      cy={yOffset}
                      r="3"
                      fill="white"
                      opacity="0.9"
                    />
                    <line
                      x1={lineStartX}
                      y1={yOffset}
                      x2={lineEndX}
                      y2={lineY}
                      className="stroke-slate-900/30 dark:stroke-slate-100/30"
                      strokeWidth="1.5"
                    />
                    <rect
                      x={calloutX}
                      y={calloutY}
                      width={calloutWidth}
                      height={calloutHeight}
                      rx="6"
                      className="fill-white dark:fill-slate-950 stroke-black dark:stroke-white"
                      strokeWidth="2"
                    />
                    <text
                      x={calloutX + 12}
                      y={calloutY + 17}
                      className="fill-slate-950 dark:fill-slate-50 font-bold text-[11px]"
                      pointerEvents="none"
                    >
                      {region.name}
                    </text>
                    <text
                      x={calloutX + 12}
                      y={calloutY + 32}
                      className="fill-slate-600 dark:fill-slate-400 text-[10px] font-semibold"
                      pointerEvents="none"
                    >
                      CO₂: {region.co2} ppm
                    </text>
                  </g>
                );
              })}

              {/* Map title and legend */}
              <g>
                <text x="20" y="32" className="fill-slate-950 dark:fill-slate-50 font-extrabold text-[16px] uppercase tracking-wide">
                  Regional Environmental Monitoring
                </text>
                <text x="20" y="52" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-semibold">
                  Bubble size represents CO₂ emissions
                </text>
              </g>

              {/* Legend */}
              <g>
                <circle cx="670" cy="30" r="6" fill="#10b981" opacity="0.8" />
                <text x="685" y="34" className="fill-slate-950 dark:fill-slate-50 text-[11px] font-bold">
                  Low (12-30 ppm)
                </text>

                <circle cx="670" cy="55" r="6" fill="#f97316" opacity="0.8" />
                <text x="685" y="59" className="fill-slate-950 dark:fill-slate-50 text-[11px] font-bold">
                  Medium (30-45 ppm)
                </text>

                <circle cx="670" cy="80" r="6" fill="#ef4444" opacity="0.8" />
                <text x="685" y="84" className="fill-slate-950 dark:fill-slate-50 text-[11px] font-bold">
                  High (&gt;45 ppm)
                </text>
              </g>
            </svg>
          </div>

          <Card className="neo-card">
            <CardHeader>
              <CardTitle className="text-black dark:text-white font-bold uppercase tracking-wider text-xl">Region Analysis</CardTitle>
              <CardDescription className="text-slate-600 dark:text-slate-400 font-semibold">
                Environmental metrics by region
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {regionData.map((region, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-100/50 dark:bg-slate-900/50 border-2 border-slate-200 dark:border-slate-800 hover:border-black dark:hover:border-white transition-all duration-200"
                  >
                    <div className="flex items-center space-x-3 flex-1">
                      <MapPin className="h-4 w-4 text-blue-500 dark:text-blue-400" />
                      <div>
                        <p className="text-slate-900 dark:text-white font-bold text-sm">{region.name}</p>
                        <div className="flex flex-wrap gap-3 text-xs text-slate-600 dark:text-slate-400 font-semibold mt-0.5">
                          <span>CO₂: {region.co2} ppm</span>
                          <span>Temp: {region.temp}°C</span>
                        </div>
                      </div>
                    </div>
                    <Badge
                      className={
                        region.quality === "Good"
                          ? "bg-emerald-500/20 text-emerald-700 dark:text-emerald-400 border-emerald-500/30"
                          : region.quality === "Fair"
                          ? "bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30"
                          : "bg-rose-500/20 text-rose-700 dark:text-rose-400 border-rose-500/30"
                      }
                    >
                      {region.quality}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
