"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useTheme } from "next-themes";
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from "recharts";
import {
  AlertTriangle,
  Droplets,
  Thermometer,
  Wind,
  Flame,
  Shield,
  Compass,
  Activity,
  ShieldAlert,
  Info
} from "lucide-react";

const districtsList = [
  "All Districts",
  "Kolkata",
  "Howrah",
  "South 24 Parganas",
  "Purba Medinipur",
  "Darjeeling"
];

const allAlerts: Record<string, Array<{
  type: string;
  risk: number;
  location: string;
  arriving: string;
  severity: "high" | "medium";
  icon: React.ComponentType<any>;
  color: string;
}>> = {
  "All Districts": [
    { type: "Flood", risk: 85, location: "South 24 Parganas (Sundarbans)", arriving: "12 hours", severity: "high", icon: Droplets, color: "text-blue-500" },
    { type: "Heatwave", risk: 72, location: "Kolkata Central", arriving: "24 hours", severity: "high", icon: Thermometer, color: "text-red-500" },
    { type: "Air Pollution", risk: 58, location: "Howrah Industrial Belt", arriving: "6 hours", severity: "medium", icon: Wind, color: "text-yellow-500" },
    { type: "Landslide", risk: 45, location: "Darjeeling Hills", arriving: "48 hours", severity: "medium", icon: AlertTriangle, color: "text-amber-500" }
  ],
  "Kolkata": [
    { type: "Heatwave", risk: 78, location: "Kolkata Central", arriving: "12 hours", severity: "high", icon: Thermometer, color: "text-red-500" },
    { type: "Air Pollution", risk: 65, location: "Kolkata Bypass", arriving: "6 hours", severity: "medium", icon: Wind, color: "text-yellow-500" }
  ],
  "Howrah": [
    { type: "Air Pollution", risk: 82, location: "Howrah Industrial Belt", arriving: "4 hours", severity: "high", icon: Wind, color: "text-red-500" },
    { type: "Flood", risk: 52, location: "Howrah Riverbank", arriving: "24 hours", severity: "medium", icon: Droplets, color: "text-blue-500" }
  ],
  "South 24 Parganas": [
    { type: "Flood", risk: 88, location: "Canning & Sundarbans Delta", arriving: "8 hours", severity: "high", icon: Droplets, color: "text-blue-500" }
  ],
  "Purba Medinipur": [
    { type: "Flood", risk: 92, location: "Digha Coastal Zone", arriving: "6 hours", severity: "high", icon: Droplets, color: "text-blue-500" }
  ],
  "Darjeeling": [
    { type: "Landslide", risk: 80, location: "Darjeeling Town & Mirik", arriving: "24 hours", severity: "high", icon: AlertTriangle, color: "text-red-500" },
    { type: "Wildfire", risk: 40, location: "Singalila Forest", arriving: "48 hours", severity: "medium", icon: Flame, color: "text-orange-500" }
  ]
};

const allForecasts: Record<string, Array<{ day: string; risk: number }>> = {
  "All Districts": [
    { day: "Today", risk: 45 }, { day: "Tomorrow", risk: 58 }, { day: "Day 3", risk: 72 },
    { day: "Day 4", risk: 85 }, { day: "Day 5", risk: 78 }, { day: "Day 6", risk: 65 }, { day: "Day 7", risk: 42 }
  ],
  "Kolkata": [
    { day: "Today", risk: 60 }, { day: "Tomorrow", risk: 70 }, { day: "Day 3", risk: 78 },
    { day: "Day 4", risk: 75 }, { day: "Day 5", risk: 65 }, { day: "Day 6", risk: 55 }, { day: "Day 7", risk: 48 }
  ],
  "Howrah": [
    { day: "Today", risk: 50 }, { day: "Tomorrow", risk: 65 }, { day: "Day 3", risk: 82 },
    { day: "Day 4", risk: 70 }, { day: "Day 5", risk: 60 }, { day: "Day 6", risk: 50 }, { day: "Day 7", risk: 45 }
  ],
  "South 24 Parganas": [
    { day: "Today", risk: 40 }, { day: "Tomorrow", risk: 55 }, { day: "Day 3", risk: 70 },
    { day: "Day 4", risk: 88 }, { day: "Day 5", risk: 80 }, { day: "Day 6", risk: 60 }, { day: "Day 7", risk: 35 }
  ],
  "Purba Medinipur": [
    { day: "Today", risk: 35 }, { day: "Tomorrow", risk: 60 }, { day: "Day 3", risk: 85 },
    { day: "Day 4", risk: 92 }, { day: "Day 5", risk: 75 }, { day: "Day 6", risk: 50 }, { day: "Day 7", risk: 30 }
  ],
  "Darjeeling": [
    { day: "Today", risk: 30 }, { day: "Tomorrow", risk: 45 }, { day: "Day 3", risk: 65 },
    { day: "Day 4", risk: 80 }, { day: "Day 5", risk: 70 }, { day: "Day 6", risk: 55 }, { day: "Day 7", risk: 40 }
  ]
};

// High-fidelity district sector parameters for 6x6 grid generation
const districtMeta: Record<string, {
  latRange: [number, number];
  lngRange: [number, number];
  zones: string[];
}> = {
  "All Districts": {
    latRange: [21.5, 27.2],
    lngRange: [87.5, 89.0],
    zones: ["Sundarbans Coastal", "Kolkata Metro Core", "Howrah Heavy Belt", "Digha Marine Sector", "Darjeeling Mirik Peak", "Maldah Agro Zone", "Siliguri Gateway", "Asansol Industrial"]
  },
  "Kolkata": {
    latRange: [22.48, 22.62],
    lngRange: [88.32, 88.44],
    zones: ["Salt Lake Sec V", "Shambazar North", "Park Street Core", "Alipore Delta Area", "Tollygunge South", "Dum Dum Border", "Esplanade Central", "Ballygunge South", "Kolkata Port West", "Chinatown East", "Rajarhat New Town", "Behala Southwest"]
  },
  "Howrah": {
    latRange: [22.54, 22.66],
    lngRange: [88.22, 88.34],
    zones: ["Howrah Station Core", "Shalimar Port South", "Liluah Industrial", "Bally Rail Crossing", "Sankrail Grid East", "Uluberia Delta", "Salkia Waterfront", "Ramrajatala Sector", "Andul Bypass West", "Sibpur Botanical Zone"]
  },
  "South 24 Parganas": {
    latRange: [21.80, 22.40],
    lngRange: [88.30, 88.80],
    zones: ["Sajnekhali Biosphere", "Canning Delta Crossing", "Diamond Harbour Port", "Baruipur Agri Lands", "Gosaba Wildlife Outpost", "Sonarpur Junction", "Namkhana Shoreline", "Patharpratima Sector", "Kakdwip Ferry Ghat", "Basanti Estuary"]
  },
  "Purba Medinipur": {
    latRange: [21.60, 22.20],
    lngRange: [87.40, 88.00],
    zones: ["Digha Beach Front", "Haldia Refinery Area", "Tamluk Archeo Zone", "Contai Bypass South", "Mandarmoni Retreat", "Kolaghat Power Sector", "Panskura Agro Grid", "Nandigram Estuary", "Tajpur Port Sector"]
  },
  "Darjeeling": {
    latRange: [26.85, 27.20],
    lngRange: [88.10, 88.35],
    zones: ["Mirik Tea Valley", "Kurseong Highlands", "Kalimpong Border", "Siliguri Rail Link", "Tiger Hill Summit", "Singalila Ridge", "Darjeeling Mall", "Happy Valley Tea Estate", "Ghoom High Pass", "Takdah Pine Forest"]
  }
};

interface SectorData {
  x: number;
  y: number;
  name: string;
  coords: string;
  risks: {
    flood: number;
    thermal: number;
    aqi: number;
  };
  actions: {
    flood: string;
    thermal: string;
    aqi: string;
  };
}

function generateHeatmapGrid(districtName: string): SectorData[] {
  const meta = districtMeta[districtName] || districtMeta["All Districts"];
  const grid: SectorData[] = [];
  
  for (let y = 0; y < 6; y++) {
    for (let x = 0; x < 6; x++) {
      const zoneIndex = (y * 6 + x) % meta.zones.length;
      const zoneName = meta.zones[zoneIndex];
      
      // Calculate realistic latitude and longitude increments
      const lat = meta.latRange[0] + (y / 5) * (meta.latRange[1] - meta.latRange[0]);
      const lng = meta.lngRange[0] + (x / 5) * (meta.lngRange[1] - meta.lngRange[0]);
      const coords = `${lat.toFixed(4)}° N, ${lng.toFixed(4)}° E`;
      
      let floodRisk = 0;
      let thermalRisk = 0;
      let aqiRisk = 0;
      
      // Generate highly descriptive, location-aware mathematical hazard patterns
      if (districtName === "Kolkata") {
        thermalRisk = Math.round(55 + 40 * Math.exp(-((x - 2.5) ** 2 + (y - 2.5) ** 2) / 3));
        floodRisk = Math.round(40 + 45 * Math.exp(-((x - 4.5) ** 2 + (y - 1.5) ** 2) / 4));
        aqiRisk = Math.round(50 + 40 * Math.sin((x + y) / 1.5));
      } else if (districtName === "South 24 Parganas" || districtName === "Purba Medinipur") {
        floodRisk = Math.round(95 - y * 12 + Math.sin(x) * 5);
        thermalRisk = Math.round(30 + x * 8 + y * 4);
        aqiRisk = Math.round(25 + y * 6 + x * 5);
      } else if (districtName === "Darjeeling") {
        floodRisk = Math.round(30 + x * 5 + (5 - y) * 8); // Landslide risk mapped to terrain height
        thermalRisk = Math.round(15 + y * 8); 
        aqiRisk = Math.round(15 + Math.sin(x * y) * 15);
      } else {
        floodRisk = Math.round(35 + Math.sin(x) * 25 + Math.cos(y) * 20);
        thermalRisk = Math.round(40 + Math.cos(x) * 20 + Math.sin(y) * 25);
        aqiRisk = Math.round(30 + Math.sin(x + y) * 35);
      }
      
      // Ensure risk metrics sit between standard parameters
      floodRisk = Math.max(10, Math.min(98, floodRisk));
      thermalRisk = Math.max(10, Math.min(98, thermalRisk));
      aqiRisk = Math.max(10, Math.min(98, aqiRisk));
      
      // Localized disaster early intervention recommendations
      const floodAction = floodRisk > 75 
        ? "CRITICAL MANDATE: Deploy high-capacity municipal canal pump arrays. Secure secondary sluice barriers. Prepare low-lying zones for flash evacuation alerts."
        : floodRisk > 45 
        ? "STAGE 2 INTERVENTION: Clear stormwater catch pits. Initiate automated backup power systems at pumping grids."
        : "STATUS DEPLOYMENT: Routine inspection of local drainage vectors. Standard sea wall / river bank telemetry logging.";
        
      const thermalAction = thermalRisk > 75
        ? "CRITICAL MANDATE: Initiate high-capacity urban water misting networks. Open air-conditioned public cooling centers. Impose dry-scrubber ventilation peaks."
        : thermalRisk > 45
        ? "STAGE 2 INTERVENTION: Deploy public drinking water and emergency rehydration stations. Limit dense outdoor labor grids between 11 AM - 3 PM."
        : "STATUS DEPLOYMENT: Monitoring thermal indices via IoT urban island sensors. Standard energy grid load distribution.";
        
      const aqiAction = aqiRisk > 75
        ? "CRITICAL MANDATE: Enforce strict emissions load throttling at steel/thermal plants. Mandate particulate misting. Issue public high-filtration mask advisories."
        : aqiRisk > 45
        ? "STAGE 2 INTERVENTION: Restrict heavy commercial truck transit times in urban centers. Spray major street networks to suppress dust."
        : "STATUS DEPLOYMENT: Real-time particulate sensors recording normal ambient levels. Standard stack sampling protocols.";
        
      grid.push({
        x,
        y,
        name: zoneName,
        coords,
        risks: {
          flood: floodRisk,
          thermal: thermalRisk,
          aqi: aqiRisk
        },
        actions: {
          flood: floodAction,
          thermal: thermalAction,
          aqi: aqiAction
        }
      });
    }
  }
  
  return grid;
}

export default function DisasterPredictionPage() {
  const { resolvedTheme } = useTheme();
  const [selectedDistrict, setSelectedDistrict] = useState("All Districts");
  const [activeLayer, setActiveLayer] = useState<"flood" | "thermal" | "aqi">("flood");
  const [selectedCell, setSelectedCell] = useState<{ x: number; y: number }>({ x: 2, y: 3 });
  
  const activeAlerts = allAlerts[selectedDistrict] || [];
  const predictionData = allForecasts[selectedDistrict] || [];
  const heatmapData = generateHeatmapGrid(selectedDistrict);
  
  // Find current active sector from coordinates
  const inspectedSector = heatmapData.find(c => c.x === selectedCell.x && c.y === selectedCell.y) || heatmapData[0];
  const inspectedRisk = inspectedSector.risks[activeLayer];
  const inspectedAction = inspectedSector.actions[activeLayer];

  // Precise Neo-Brutalist cell color index depending on risk levels
  function getHeatmapBgClass(risk: number, isCurrent: boolean) {
    let colorClass = "";
    if (risk < 30) {
      colorClass = "bg-emerald-500 dark:bg-emerald-600 text-black";
    } else if (risk < 55) {
      colorClass = "bg-[#FFE500] text-black";
    } else if (risk < 75) {
      colorClass = "bg-orange-500 text-black";
    } else if (risk < 88) {
      colorClass = "bg-rose-500 text-white";
    } else {
      colorClass = "bg-purple-600 text-white";
    }
    
    const outlineClass = isCurrent 
      ? "ring-4 ring-black dark:ring-white scale-105 z-10 border-3 border-black dark:border-white shadow-none" 
      : "border-2 border-black dark:border-slate-800 hover:scale-105";

    return `${colorClass} ${outlineClass} transition-all duration-150`;
  }

  function getStatusLabel(risk: number) {
    if (risk < 30) return { label: "LOW ALERT", color: "bg-emerald-100 dark:bg-emerald-950/50 text-emerald-800 dark:text-emerald-400 border-emerald-500/30" };
    if (risk < 55) return { label: "MODERATE", color: "bg-yellow-100 dark:bg-yellow-950/50 text-yellow-800 dark:text-yellow-400 border-yellow-500/30" };
    if (risk < 75) return { label: "HIGH ALERT", color: "bg-orange-100 dark:bg-orange-950/50 text-orange-800 dark:text-orange-400 border-orange-500/30" };
    if (risk < 88) return { label: "CRITICAL", color: "bg-rose-100 dark:bg-rose-950/50 text-rose-800 dark:text-rose-400 border-rose-500/30" };
    return { label: "EXTREME CRISIS", color: "bg-purple-100 dark:bg-purple-950/50 text-purple-800 dark:text-purple-400 border-purple-500/30" };
  }

  const currentStatus = getStatusLabel(inspectedRisk);

  return (
    <div className="page-shell space-y-6">
      {/* Header */}
      <div className="page-header">
        <div>
          <h1 className="page-title text-slate-950 dark:text-white">Disaster Alerts</h1>
          <p className="page-subtitle text-slate-700 dark:text-slate-300">Early warning prediction console and real-time risk assessment</p>
        </div>
        <div className="flex flex-col sm:flex-row sm:items-end gap-4">
          <div className="flex flex-col gap-1.5 text-left">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
              District Focus
            </span>
            <select
              value={selectedDistrict}
              onChange={(e) => setSelectedDistrict(e.target.value)}
              className="neo-input py-1.5 px-4 text-sm bg-white dark:bg-slate-900 border-2 border-black dark:border-white font-bold cursor-pointer min-w-[200px] text-slate-950 dark:text-white"
            >
              {districtsList.map((dist) => (
                <option key={dist} value={dist}>
                  {dist}
                </option>
              ))}
            </select>
          </div>
          <Badge className="neo-badge bg-rose-400 text-black border-2 border-black dark:border-white h-fit mt-auto font-black">
            {activeAlerts.length} Active Warnings
          </Badge>
        </div>
      </div>

      {/* Critical Alerts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {activeAlerts.map((alert, idx) => {
          const Icon = alert.icon;
          return (
            <Card
              key={idx}
              className={`neo-card transition-transform duration-200 hover:-translate-y-1 ${
                alert.severity === "high"
                  ? "border-rose-500 dark:border-rose-400"
                  : "border-amber-500 dark:border-amber-400"
              }`}
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="p-2.5 rounded-lg border-2 border-black dark:border-white bg-slate-100 dark:bg-slate-900">
                      <Icon className={`h-6 w-6 ${alert.color}`} />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-950 dark:text-white uppercase tracking-wide text-sm">{alert.type} Alert</h3>
                      <p className="text-xs text-slate-600 dark:text-slate-400 font-semibold">{alert.location}</p>
                    </div>
                  </div>
                  <Badge
                    className={
                      alert.severity === "high"
                        ? "bg-rose-500/20 text-rose-700 dark:text-rose-400 border-rose-500/30"
                        : "bg-amber-500/20 text-amber-700 dark:text-amber-400 border-amber-500/30"
                    }
                  >
                    {alert.severity.toUpperCase()}
                  </Badge>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs font-bold uppercase tracking-wider">
                    <span className="text-slate-700 dark:text-slate-300">Risk Severity Level</span>
                    <span className="text-slate-950 dark:text-white">{alert.risk}%</span>
                  </div>
                  <div className="neo-progress bg-slate-100 dark:bg-slate-900 border-2 border-black dark:border-white">
                    <div
                      className="neo-progress-fill bg-rose-500 dark:bg-rose-400"
                      style={{ width: `${alert.risk}%` }}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-200 dark:border-slate-800">
                  <span className="text-xs font-bold text-slate-500 dark:text-slate-500 uppercase">Estimated ETA</span>
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wide">Arriving in {alert.arriving}</span>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {activeAlerts.length === 0 && (
          <div className="col-span-full neo-card p-8 text-center bg-slate-100/50 dark:bg-slate-900/50">
            <Shield className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-950 dark:text-white uppercase">All Systems Normal</h3>
            <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mt-1">
              No active disaster warnings or predicted critical climate risks for {selectedDistrict}.
            </p>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Forecast */}
        <Card className="neo-card">
          <CardHeader>
            <CardTitle className="text-slate-950 dark:text-white font-bold uppercase tracking-wider text-xl">7-Day Risk Forecast</CardTitle>
            <CardDescription className="text-slate-600 dark:text-slate-400 font-semibold">
              Predicted disaster risk levels by day for {selectedDistrict}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={predictionData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-slate-200 dark:stroke-slate-800" />
                <XAxis dataKey="day" className="fill-slate-600 dark:fill-slate-400 text-[11px] font-bold" stroke={resolvedTheme === "dark" ? "#ffffff" : "#000000"} />
                <YAxis className="fill-slate-600 dark:fill-slate-400 text-[11px] font-bold" stroke={resolvedTheme === "dark" ? "#ffffff" : "#000000"} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: resolvedTheme === "dark" ? "#1c1d22" : "#ffffff",
                    border: "3px solid var(--border)",
                    borderRadius: "12px",
                    boxShadow: "4px 4px 0px 0px var(--border)",
                    color: resolvedTheme === "dark" ? "#ffffff" : "#000000",
                    fontFamily: "var(--font-sans)",
                    fontWeight: "bold"
                  }}
                />
                <Line
                  type="monotone"
                  dataKey="risk"
                  stroke="#ef4444"
                  strokeWidth={3}
                  dot={{ fill: "#ef4444", r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Spatial Grid Heatmap Card */}
        <Card className="neo-card overflow-hidden">
          <CardHeader className="pb-3">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div>
                <CardTitle className="text-slate-950 dark:text-white font-bold uppercase tracking-wider text-xl">Risk Heatmap</CardTitle>
                <CardDescription className="text-slate-600 dark:text-slate-400 font-semibold">
                  Select coordinates below to inspect active hazard matrices
                </CardDescription>
              </div>
              <div className="flex bg-slate-100 dark:bg-slate-900 border-2 border-black dark:border-white p-0.5 rounded-lg w-fit">
                <button
                  onClick={() => setActiveLayer("flood")}
                  className={`px-3 py-1 text-[11px] sm:text-xs font-black uppercase tracking-wider rounded-md transition-all ${
                    activeLayer === "flood"
                      ? "bg-[#FFE500] text-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      : "text-slate-700 dark:text-slate-300 hover:text-slate-950"
                  }`}
                >
                  Flood
                </button>
                <button
                  onClick={() => setActiveLayer("thermal")}
                  className={`px-3 py-1 text-[11px] sm:text-xs font-black uppercase tracking-wider rounded-md transition-all ${
                    activeLayer === "thermal"
                      ? "bg-[#FFE500] text-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      : "text-slate-700 dark:text-slate-300 hover:text-slate-950"
                  }`}
                >
                  Thermal
                </button>
                <button
                  onClick={() => setActiveLayer("aqi")}
                  className={`px-3 py-1 text-[11px] sm:text-xs font-black uppercase tracking-wider rounded-md transition-all ${
                    activeLayer === "aqi"
                      ? "bg-[#FFE500] text-black border-2 border-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
                      : "text-slate-700 dark:text-slate-300 hover:text-slate-950"
                  }`}
                >
                  AQI
                </button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-4 sm:p-6 pt-0">
            <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
              {/* Heatmap Grid Interface */}
              <div className="xl:col-span-7 flex flex-col space-y-3">
                <div className="flex items-center justify-between text-[10px] sm:text-xs font-extrabold uppercase tracking-wider text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800 pb-1">
                  <span>North Sector Latitude Bounds</span>
                  <span>South Sector Latitude Bounds</span>
                </div>
                
                <div className="flex">
                  {/* Y-axis Labels */}
                  <div className="flex flex-col justify-between pr-2 text-[9px] font-black text-slate-500 dark:text-slate-400 select-none pb-8 pt-2">
                    <span>Y5</span>
                    <span>Y4</span>
                    <span>Y3</span>
                    <span>Y2</span>
                    <span>Y1</span>
                    <span>Y0</span>
                  </div>

                  {/* Grid Body */}
                  <div className="flex-1 flex flex-col">
                    <div className="grid grid-cols-6 gap-1.5 sm:gap-2">
                      {/* Render grid from top to bottom (Y5 down to Y0) */}
                      {Array.from({ length: 6 }).map((_, index) => {
                        const y = 5 - index; // Invert to draw high Y at the top
                        return Array.from({ length: 6 }).map((_, x) => {
                          const cell = heatmapData.find(c => c.x === x && c.y === y) || heatmapData[0];
                          const risk = cell.risks[activeLayer];
                          const isCurrent = selectedCell.x === x && selectedCell.y === y;
                          
                          return (
                            <button
                              key={`${x}-${y}`}
                              onClick={() => setSelectedCell({ x, y })}
                              className={`aspect-square rounded-lg flex flex-col items-center justify-center p-1 cursor-pointer font-black ${getHeatmapBgClass(risk, isCurrent)}`}
                              title={`${cell.name} (${risk}%)`}
                            >
                              <span className="text-[10px] sm:text-xs tracking-tighter drop-shadow-sm font-extrabold">
                                {risk}%
                              </span>
                            </button>
                          );
                        });
                      })}
                    </div>
                    {/* X-axis Labels */}
                    <div className="grid grid-cols-6 gap-1.5 sm:gap-2 pt-2 text-center text-[9px] font-black text-slate-500 dark:text-slate-400 select-none">
                      <span>X0</span>
                      <span>X1</span>
                      <span>X2</span>
                      <span>X3</span>
                      <span>X4</span>
                      <span>X5</span>
                    </div>
                  </div>
                </div>
                
                {/* Horizontal Coordinate Compass Labels */}
                <div className="flex justify-between items-center text-[10px] font-black uppercase text-slate-500 dark:text-slate-400 pt-1">
                  <span>West Longitude Bounds (W)</span>
                  <span>East Longitude Bounds (E)</span>
                </div>

                {/* Heatmap Custom Legend bar */}
                <div className="border-t border-slate-200 dark:border-slate-800 pt-3">
                  <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400 mb-1.5">
                    <span>Severity Legend</span>
                    <span>Risk Percentages</span>
                  </div>
                  <div className="grid grid-cols-5 gap-1 text-[8px] sm:text-[10px] font-extrabold text-center uppercase tracking-wide">
                    <div className="bg-emerald-500 text-black py-0.5 rounded border border-black/20">Low &lt;30%</div>
                    <div className="bg-[#FFE500] text-black py-0.5 rounded border border-black/20">Mod 30-55%</div>
                    <div className="bg-orange-500 text-black py-0.5 rounded border border-black/20">High 55-75%</div>
                    <div className="bg-rose-500 text-white py-0.5 rounded border border-black/20">Sev 75-88%</div>
                    <div className="bg-purple-600 text-white py-0.5 rounded border border-black/20">Ext &gt;88%</div>
                  </div>
                </div>
              </div>

              {/* Sector Intelligence Inspector */}
              <div className="xl:col-span-5 flex flex-col h-full bg-slate-50 dark:bg-slate-900/40 rounded-xl border-2 border-black dark:border-white p-4 text-slate-950 dark:text-white">
                <div className="flex items-center space-x-2 pb-3 border-b border-black/10 dark:border-white/10 mb-4">
                  <Compass className="h-5 w-5 text-indigo-500" />
                  <div>
                    <h4 className="text-[11px] font-black text-slate-500 dark:text-slate-400 uppercase tracking-widest leading-none">Sector Inspector</h4>
                    <h3 className="font-extrabold text-slate-950 dark:text-white text-sm uppercase tracking-wide">Grid Sector ({selectedCell.x}, {selectedCell.y})</h3>
                  </div>
                </div>

                {/* Sector Administrative Details */}
                <div className="space-y-4 flex-1">
                  <div>
                    <span className="text-[10px] font-black text-slate-500 dark:text-slate-500 uppercase tracking-widest block mb-0.5">Location Identifier</span>
                    <span className="text-sm font-extrabold text-slate-950 dark:text-white uppercase tracking-wide">{inspectedSector.name}</span>
                  </div>

                  <div className="flex justify-between items-center bg-white dark:bg-slate-900 p-2 rounded-lg border border-black/10 dark:border-white/10">
                    <div>
                      <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest block leading-none">Geo Coords</span>
                      <span className="text-xs font-mono font-bold text-slate-950 dark:text-slate-300">{inspectedSector.coords}</span>
                    </div>
                    <Compass className="h-4 w-4 text-slate-400" />
                  </div>

                  {/* Inspector Risk Metrics Meter */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between items-end">
                      <span className="text-[10px] font-black text-slate-500 dark:text-slate-500 uppercase tracking-widest">Inspected Index Risk</span>
                      <Badge className={`neo-badge py-0.5 px-2 text-[9px] font-black tracking-widest ${currentStatus.color}`}>
                        {currentStatus.label}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="neo-progress bg-slate-200 dark:bg-slate-950 border-2 border-black dark:border-white h-5 flex-1 relative overflow-hidden">
                        <div
                          className="neo-progress-fill bg-rose-500 dark:bg-rose-400 h-full transition-all duration-300"
                          style={{ width: `${inspectedRisk}%` }}
                        />
                      </div>
                      <span className="text-sm sm:text-base font-black text-slate-950 dark:text-white">{inspectedRisk}%</span>
                    </div>
                  </div>

                  {/* AI Response Mitigation Sheet */}
                  <div className="pt-2 border-t border-black/10 dark:border-white/10 space-y-2">
                    <div className="flex items-center space-x-1 text-[10px] font-black text-slate-500 dark:text-slate-500 uppercase tracking-widest">
                      <ShieldAlert className="h-3.5 w-3.5 text-rose-500" />
                      <span>Early Intervention Response Plan</span>
                    </div>
                    
                    <div className="bg-rose-400/10 text-slate-950 dark:text-rose-100 p-3 rounded-lg border-2 border-rose-500/20 text-xs leading-relaxed font-semibold">
                      <div className="flex items-start space-x-2">
                        <Info className="h-4 w-4 text-rose-500 flex-shrink-0 mt-0.5" />
                        <span>{inspectedAction}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-black/10 dark:border-white/10 flex items-center justify-between text-[9px] font-black text-slate-400 uppercase tracking-widest">
                  <span>Sensor Sync</span>
                  <span className="flex items-center text-emerald-500">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse mr-1"></span>
                    Live Telemetry
                  </span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
