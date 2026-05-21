"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { 
  Award, 
  Coins, 
  Leaf, 
  CheckCircle2, 
  Circle, 
  AlertTriangle, 
  Camera, 
  Sparkles, 
  ArrowRight, 
  User, 
  Send, 
  Plus, 
  Info,
  TrendingDown,
  Building,
  Check,
  Wind,
  Trees,
  Shield,
  Clock,
  Zap,
  Recycle,
  Trash2,
  Bell,
  RefreshCw
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from "recharts";

interface PublicDashboardProps {
  userEmail: string;
}

interface ActionItem {
  id: string;
  label: string;
  points: number;
  tokens: number;
  category: "TRANSIT" | "ENERGY" | "WASTE" | "COMMUNITY";
}

interface CitizenReport {
  id: string;
  district: string;
  category: string;
  description: string;
  status: "PENDING" | "VERIFIED" | "RESOLVED";
  timestamp: string;
  photoAttached?: string;
}

interface DistrictSentinelData {
  name: string;
  authority: string;
  aqi: number;
  aqiStatus: "GOOD" | "MODERATE" | "POOR";
  aqiColor: string;
  aqiAdvisory: string;
  greenCover: number;
  greenTarget: number;
  primaryRiskName: string;
  primaryRiskValue: number;
  primaryRiskColor: string;
  bulletin: string;
}

const DISTRICT_SENTINELS: Record<string, DistrictSentinelData> = {
  kolkata: {
    name: "Kolkata (KMC)",
    authority: "Kolkata Municipal Corporation",
    aqi: 142,
    aqiStatus: "MODERATE",
    aqiColor: "bg-[#ffe500]",
    aqiAdvisory: "Elevated particulate dust and landfill methane. Sensitive citizens should consider wearing filtration masks outdoors.",
    greenCover: 12.5,
    greenTarget: 20,
    primaryRiskName: "Monsoon Waterlogging Index",
    primaryRiskValue: 82,
    primaryRiskColor: "bg-cyan-500",
    bulletin: "Storm drainage evacuation pumps actively engaged in sub-wards. Dhapa landfill bio-capping installation underway."
  },
  darjeeling: {
    name: "Darjeeling (GTA)",
    authority: "Gorkhaland Territorial Administration",
    aqi: 48,
    aqiStatus: "GOOD",
    aqiColor: "bg-emerald-400",
    aqiAdvisory: "Excellent and pristine alpine air quality index. Safe for high-intensity physical outdoor exercises.",
    greenCover: 54.2,
    greenTarget: 60,
    primaryRiskName: "Slope Shear Failure Index",
    primaryRiskValue: 78,
    primaryRiskColor: "bg-pink-500",
    bulletin: "Rohini Road landslide slip indicators registered. Jhora springs watershed restoration ongoing at community reservoirs."
  },
  purulia: {
    name: "Purulia District",
    authority: "Purulia Zilla Parishad",
    aqi: 98,
    aqiStatus: "MODERATE",
    aqiColor: "bg-[#ffe500]",
    aqiAdvisory: "Dry weather with coarse dust suspends. Hydrate continuously and minimize direct solar exposure during midday hours.",
    greenCover: 18.2,
    greenTarget: 25,
    primaryRiskName: "Soil Moisture Deficit Index",
    primaryRiskValue: 88,
    primaryRiskColor: "bg-orange-500",
    bulletin: "Excavation of 150 mini-recharge agricultural ponds in progress. Heatwave emergency cooling zones active."
  },
  sundarbans: {
    name: "Sundarbans Board",
    authority: "Sundarbans Development Board",
    aqi: 52,
    aqiStatus: "MODERATE",
    aqiColor: "bg-[#ffe500]",
    aqiAdvisory: "Maritime spray mixed air, moderate quality. Monitor low-pressure systems and wave surges carefully.",
    greenCover: 68.4,
    greenTarget: 75,
    primaryRiskName: "Tidal Surge Dyke Breach Risk",
    primaryRiskValue: 85,
    primaryRiskColor: "bg-red-500",
    bulletin: "Gosaba high-tension geotextile mud dykes rock armor reinforcements active. Mangrove afforestation target 94% met."
  }
};

// Premium rounded progress bars for widgets
function RankProgressBar({ value, colorClass }: { value: number; colorClass: string }) {
  return (
    <div className="w-full mt-1.5">
      <div className="relative w-full h-3.5 border-2 border-black dark:border-white bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden shadow-[1px_1px_0px_rgba(0,0,0,1)] flex items-center">
        <div
          className={cn("h-full border-r-2 border-black dark:border-white transition-all duration-700 ease-out", colorClass)}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}

function GreenCoverProgressBar({ value, target }: { value: number; target: number }) {
  const percent = Math.min(100, Math.round((value / target) * 100));
  return (
    <div className="w-full mt-1.5">
      <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase mb-1">
        <span>Current: {value}%</span>
        <span>Target: {target}%</span>
      </div>
      <div className="relative w-full h-4.5 border-2 border-black bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] flex items-center">
        <div
          className="h-full border-r-2 border-black bg-emerald-400 transition-all duration-500"
          style={{ width: `${percent}%` }}
        />
      </div>
      <div className="text-[9px] font-black text-slate-600 dark:text-slate-300 mt-1.5 uppercase text-right leading-none">
        {percent}% of restoration goal met
      </div>
    </div>
  );
}

function RiskMeter({ value, colorClass }: { value: number; colorClass: string }) {
  return (
    <div className="w-full mt-1.5">
      <div className="flex justify-between items-center text-[10px] font-bold text-slate-500 uppercase mb-1">
        <span>Threat Index</span>
        <span className="font-mono font-black">{value}%</span>
      </div>
      <div className="relative w-full h-4.5 border-2 border-black bg-slate-100 dark:bg-slate-800 rounded-lg overflow-hidden shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)] flex items-center">
        <div
          className={cn("h-full border-r-2 border-black transition-all duration-500", colorClass)}
          style={{ width: `${value}%` }}
        />
      </div>
      <div className="text-[9px] font-black text-slate-600 dark:text-slate-300 mt-1.5 uppercase text-right leading-none">
        {value >= 80 ? "🚨 Critical Exposure" : value >= 50 ? "⚠️ Heavy Risk" : "✓ Manageable Buffer"}
      </div>
    </div>
  );
}

export default function PublicDashboard({ userEmail }: PublicDashboardProps) {
  // Shared points and tokens states
  const [points, setPoints] = useState<number>(340);
  const [tokens, setTokens] = useState<number>(180);
  const [completedActions, setCompletedActions] = useState<string[]>([]);
  const [reports, setReports] = useState<CitizenReport[]>([]);
  
  // Dashboard Interactive Selector
  const [selectedDistrict, setSelectedDistrict] = useState<string>("kolkata");

  // Dashboard Interactive Form States
  const [reportDistrict, setReportDistrict] = useState("Kolkata");
  const [reportCategory, setReportCategory] = useState("Waterlogging");
  const [reportDesc, setReportDesc] = useState("");
  const [showReportSuccess, setShowReportSuccess] = useState(false);

  // Landmark camera simulation states
  const [cameraLoading, setCameraLoading] = useState(false);
  const [capturedPhotoName, setCapturedPhotoName] = useState<string | undefined>(undefined);

  // Live administrative feed alert
  const [liveAlert, setLiveAlert] = useState<string | null>(null);

  // Carbon Footprint Calculator States
  const [transportType, setTransportType] = useState("car"); // car, bike, transit, walk
  const [electricityVal, setElectricityVal] = useState(250); // kWh/month
  const [wasteRecycling, setWasteRecycling] = useState(50); // percentage
  const [carbonCalculated, setCarbonCalculated] = useState(3.4); // Metric Tons CO2e/year

  useEffect(() => {
    // Sync points and tokens from localStorage
    const storedPoints = window.localStorage.getItem("ecogrid_points");
    const storedTokens = window.localStorage.getItem("ecogrid_tokens");
    const storedActions = window.localStorage.getItem("ecogrid_completed_actions");
    const storedReports = window.localStorage.getItem("ecogrid_reports");

    if (storedPoints !== null) setPoints(parseInt(storedPoints));
    else window.localStorage.setItem("ecogrid_points", "340");

    if (storedTokens !== null) setTokens(parseInt(storedTokens));
    else window.localStorage.setItem("ecogrid_tokens", "180");

    if (storedActions !== null) {
      try {
        setCompletedActions(JSON.parse(storedActions));
      } catch {
        setCompletedActions([]);
      }
    } else {
      window.localStorage.setItem("ecogrid_completed_actions", JSON.stringify([]));
    }

    if (storedReports !== null) {
      try {
        setReports(JSON.parse(storedReports));
      } catch {
        setReports([]);
      }
    } else {
      const defaultReports: CitizenReport[] = [
        {
          id: "rep-1",
          district: "Kolkata",
          category: "Dhapa Waste Mounds Overflow",
          description: "Noticed heavy waste accumulation and organic gas release near Sector 4.",
          status: "VERIFIED",
          timestamp: "2 days ago",
          photoAttached: "ecogrid_snap_kolkata_8849.jpg"
        },
        {
          id: "rep-2",
          district: "Sundarbans",
          category: "River Embankment Erosion",
          description: "Minor soil slide on Gosaba embankment edge. Needs geotextile wrap reinforcement.",
          status: "RESOLVED",
          timestamp: "5 days ago",
          photoAttached: "ecogrid_snap_sundarbans_1192.jpg"
        }
      ];
      setReports(defaultReports);
      window.localStorage.setItem("ecogrid_reports", JSON.stringify(defaultReports));
    }
  }, []);

  // Sync submission validation in background thread simulation
  useEffect(() => {
    const pendingReports = reports.filter(r => r.status === "PENDING");
    if (pendingReports.length === 0) return;

    const timer = setTimeout(() => {
      const targetId = pendingReports[pendingReports.length - 1].id;
      const updatedReports = reports.map(r => {
        if (r.id === targetId) {
          return { 
            ...r, 
            status: "VERIFIED" as const, 
            timestamp: "Just now (Verified by KMC Node)" 
          };
        }
        return r;
      });

      setReports(updatedReports);
      window.localStorage.setItem("ecogrid_reports", JSON.stringify(updatedReports));

      // Extra tokens for verification: +40 pts and +30 tokens
      const newPoints = points + 40;
      const newTokens = tokens + 30;
      updateGlobalMetrics(newPoints, newTokens);

      setLiveAlert(`[ALERT] Hazard report verified in ${pendingReports[pendingReports.length - 1].district}! Awarded +40 Pts and +30 Tokens.`);
      setTimeout(() => setLiveAlert(null), 8000);
    }, 15000);

    return () => clearTimeout(timer);
  }, [reports, points, tokens]);

  // Update Points & Tokens locally and globally
  const updateGlobalMetrics = (newPoints: number, newTokens: number, newActions?: string[]) => {
    setPoints(newPoints);
    setTokens(newTokens);
    window.localStorage.setItem("ecogrid_points", newPoints.toString());
    window.localStorage.setItem("ecogrid_tokens", newTokens.toString());
    if (newActions) {
      setCompletedActions(newActions);
      window.localStorage.setItem("ecogrid_completed_actions", JSON.stringify(newActions));
    }
  };

  // Action checklist mock
  const ecoActions: ActionItem[] = [
    { id: "act-1", label: "Use Kolkata Metro or Public Transit instead of private cab", points: 25, tokens: 15, category: "TRANSIT" },
    { id: "act-2", label: "Review District early early-warning map and temperature index", points: 10, tokens: 5, category: "COMMUNITY" },
    { id: "act-3", label: "Implement home kitchen organic waste segregation", points: 15, tokens: 10, category: "WASTE" },
    { id: "act-4", label: "Switch off high-load air conditioning during peak hours (3 PM - 5 PM)", points: 30, tokens: 20, category: "ENERGY" },
    { id: "act-5", label: "Pledge to plant 2 native saplings for urban canopy boost", points: 20, tokens: 10, category: "COMMUNITY" },
  ];

  const handleActionToggle = (action: ActionItem) => {
    const isCompleted = completedActions.includes(action.id);
    let nextActions: string[];
    let nextPoints: number;
    let nextTokens: number;

    if (isCompleted) {
      nextActions = completedActions.filter(id => id !== action.id);
      nextPoints = Math.max(0, points - action.points);
      nextTokens = Math.max(0, tokens - action.tokens);
    } else {
      nextActions = [...completedActions, action.id];
      nextPoints = points + action.points;
      nextTokens = tokens + action.tokens;
    }

    updateGlobalMetrics(nextPoints, nextTokens, nextActions);
  };

  // Camera capture simulator
  const triggerCameraSnap = () => {
    setCameraLoading(true);
    setTimeout(() => {
      setCameraLoading(false);
      const randHex = Math.floor(Math.random()*16777215).toString(16).slice(0, 4);
      setCapturedPhotoName(`ecogrid_snap_${reportDistrict.toLowerCase()}_${randHex}.jpg`);
    }, 1200);
  };

  // Handle citizen reporting
  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportDesc.trim()) return;

    const newReport: CitizenReport = {
      id: `rep-${Date.now()}`,
      district: reportDistrict,
      category: reportCategory,
      description: reportDesc,
      status: "PENDING",
      timestamp: "Just now",
      photoAttached: capturedPhotoName
    };

    const nextReports = [newReport, ...reports];
    setReports(nextReports);
    window.localStorage.setItem("ecogrid_reports", JSON.stringify(nextReports));

    // Award rewards: +50 points, +50 tokens
    const nextPoints = points + 50;
    const nextTokens = tokens + 50;
    updateGlobalMetrics(nextPoints, nextTokens);

    setReportDesc("");
    setCapturedPhotoName(undefined);
    setShowReportSuccess(true);
    setTimeout(() => {
      setShowReportSuccess(false);
    }, 6000);
  };

  // Real-time carbon footprint calculation formula
  useEffect(() => {
    let transportEmissions = 0;
    if (transportType === "car") transportEmissions = 2.4;
    else if (transportType === "bike") transportEmissions = 1.2;
    else if (transportType === "transit") transportEmissions = 0.4;
    else if (transportType === "walk") transportEmissions = 0.05;

    const energyEmissions = (electricityVal * 12 * 0.85) / 1000; // rough CO2 tons
    const wasteFactor = (100 - wasteRecycling) * 0.015;

    const total = parseFloat((transportEmissions + energyEmissions + wasteFactor).toFixed(2));
    setCarbonCalculated(total);
  }, [transportType, electricityVal, wasteRecycling]);

  // Dynamic footprint evaluation category
  const getCarbonGrade = (val: number) => {
    if (val < 2.0) return { grade: "CLASS A - GREEN CITIZEN", color: "bg-[#10b981]", text: "text-black", desc: "Stellar performance! Your impact is well below the target sustainability benchmark." };
    if (val < 4.5) return { grade: "CLASS B - MODERATE CITIZEN", color: "bg-[#ffe500]", text: "text-black", desc: "Standard household emissions. You can improve by replacing carbon-heavy transport with transit." };
    return { grade: "CLASS C - ECO WARNING", color: "bg-[#ff5e8c]", text: "text-white", desc: "High footprint detected! Consider cutting electricity load and opting for local recycling efforts." };
  };

  const currentGrade = getCarbonGrade(carbonCalculated);

  // Dynamic ranking placement calculation
  const getCitizenRank = (p: number) => {
    if (p >= 500) {
      return { 
        rank: "Tier-1 Guardian", 
        desc: "Top 2% of West Bengal",
        nextTier: "Max Tier achieved",
        pointsNeeded: 0,
        percent: 100,
        color: "bg-[#10b981]"
      };
    }
    if (p >= 350) {
      const range = 500 - 350;
      const progress = p - 350;
      const percent = Math.min(100, Math.max(0, (progress / range) * 100));
      return { 
        rank: "Tier-2 Custodian", 
        desc: "Top 12% of West Bengal",
        nextTier: "Tier-1 Guardian",
        pointsNeeded: 500 - p,
        percent,
        color: "bg-[#ffe500]"
      };
    }
    const range = 350;
    const percent = Math.min(100, Math.max(0, (p / range) * 100));
    return { 
      rank: "Tier-3 Protector", 
      desc: "Active Public Contributor",
      nextTier: "Tier-2 Custodian",
      pointsNeeded: 350 - p,
      percent,
      color: "bg-[#ff5e8c]"
    };
  };

  const citizenRank = getCitizenRank(points);

  // Calculate dynamic personal carbon offset in kg CO2 saved
  const personalCarbonOffset = parseFloat(
    (
      (completedActions.length * 15.5) + 
      (reports.filter(r => r.status === "RESOLVED").length * 45) + 
      (reports.filter(r => r.status === "VERIFIED").length * 20)
    ).toFixed(1)
  );

  // Generate dynamic chart data based on simulator inputs
  const getEmissionsProjectedData = () => {
    let transportFactor = 200; // car
    if (transportType === "bike") transportFactor = 100;
    else if (transportType === "transit") transportFactor = 35;
    else if (transportType === "walk") transportFactor = 5;

    const electricityFactor = electricityVal * 0.85;
    const wasteFactor = (100 - wasteRecycling) * 1.5;

    const baseMonthly = Math.round(transportFactor + electricityFactor + wasteFactor);
    const months = [
      { name: "Jan", multiplier: 0.9 },
      { name: "Feb", multiplier: 0.85 },
      { name: "Mar", multiplier: 1.0 },
      { name: "Apr", multiplier: 1.15 },
      { name: "May", multiplier: 1.2 },
      { name: "Jun", multiplier: 1.05 }
    ];

    const targetBase = 150;

    return months.map(m => ({
      month: m.name,
      emissions: Math.round(baseMonthly * m.multiplier),
      target: Math.round(targetBase * m.multiplier)
    }));
  };

  const emissionsData = getEmissionsProjectedData();

  const activeDistrictInfo = DISTRICT_SENTINELS[selectedDistrict] || DISTRICT_SENTINELS.kolkata;

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-7xl mx-auto selection:bg-[#ff5e8c] selection:text-white pb-24">
      
      {/* Dynamic system broadcast notification */}
      {liveAlert && (
        <div className="fixed bottom-6 right-6 z-50 animate-bounce">
          <div className="neo-card bg-[#e2e8f0] border-4 border-black p-4 shadow-[4px_4px_0px_0px_#000000] rounded-xl max-w-sm flex items-start gap-3">
            <div className="size-8 rounded-full border-2 border-black bg-[#ff5e8c] flex items-center justify-center shrink-0">
              <Bell className="w-4 h-4 text-black" />
            </div>
            <div>
              <span className="block text-[10px] font-black uppercase text-blue-700">TELEMETRY DIRECTIVE</span>
              <p className="text-xs font-black text-black leading-snug mt-0.5">{liveAlert}</p>
            </div>
          </div>
        </div>
      )}

      {/* 1. HERO HERO BANNER */}
      <div className="neo-card bg-[#dbeafe] border-4 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000000] relative overflow-hidden transform -rotate-[0.5deg]">
        <div className="absolute top-0 right-0 w-64 h-64 bg-[#ffe500] rounded-full border-4 border-black shadow-[4px_4px_0px_0px_#000000] -z-10 translate-x-20 -translate-y-20 opacity-40 animate-pulse" style={{ animationDuration: '4s' }} />
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-1.5 bg-[#ff5e8c] text-white border-2 border-black px-3 py-1 font-black text-xs uppercase shadow-[2px_2px_0px_0px_#000000]">
              <Sparkles className="w-3.5 h-3.5" /> Citizen Portal Active
            </div>
            <h1 className="text-3xl sm:text-4xl font-black uppercase text-black tracking-tight leading-none mt-1">
              Welcome back, Citizen
            </h1>
            <p className="text-xs sm:text-sm font-bold text-slate-800 uppercase tracking-wide">
              Logged in: <span className="text-blue-700 bg-white border border-black px-1.5 py-0.5 rounded font-black">{userEmail}</span>
            </p>
            <p className="text-[11px] sm:text-xs font-medium text-slate-700 max-w-md pt-2">
              Every action you check, hazard you report, and pledge you sign actively reduces West Bengal's carbon deficit and rewards you with redeemable Eco Wallet credits.
            </p>
          </div>

          <div className="bg-white border-3 border-black p-4 rounded-2xl shadow-[4px_4px_0px_0px_#000000] shrink-0 sm:w-80 flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs font-black uppercase text-black">
              <span>Server Integrity</span>
              <span className="flex items-center gap-1 text-emerald-600 font-mono">
                <span className="size-2 bg-emerald-500 rounded-full animate-ping" /> ONLINE
              </span>
            </div>
            <div className="border border-dashed border-slate-200 my-1" />
            <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed">
              District Nodes Synced: <span className="text-black font-black">4/4</span> • Active Citizens: <span className="text-black font-black">12.8k</span>
            </p>
          </div>
        </div>
      </div>

      {/* 2. PERSONALIZED ECOLOGICAL IMPACT SENTINELS (Stat Widgets Row) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Carbon Offset Card */}
        <div className="neo-card bg-[#f0fdf4] border-3 border-black p-5 shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff] flex flex-col justify-between h-36 hover:-translate-y-1 transition-all rounded-2xl">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-wide">Personal Carbon Offset</span>
            <div className="size-9 border-2 border-black bg-emerald-400 rounded-xl flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_#000000]">
              <Leaf className="w-5 h-5 text-black" />
            </div>
          </div>
          <div className="mt-2">
            <span className="text-3xl font-black block text-black font-mono">{personalCarbonOffset} <span className="text-xs">kg</span></span>
            <span className="text-[9px] font-bold text-slate-500 uppercase block tracking-wider mt-0.5">Estimated Cumulative CO₂ Offsets</span>
          </div>
        </div>

        {/* Citizen Standing & Rank Card */}
        <div className="neo-card bg-[#fff7ed] border-3 border-black p-5 shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff] flex flex-col justify-between h-38 hover:-translate-y-1 transition-all rounded-2xl">
          <div className="flex items-start justify-between">
            <div className="leading-tight">
              <span className="text-[10px] font-black uppercase text-slate-500 tracking-wide block">Citizen Standing</span>
              <span className="text-sm font-black text-black uppercase mt-0.5 block">{citizenRank.rank}</span>
            </div>
            <div className="size-9 border-2 border-black bg-amber-400 rounded-xl flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_#000000] shrink-0">
              <Award className="w-5 h-5 text-black" />
            </div>
          </div>
          <div className="mt-1">
            <div className="flex justify-between text-[9px] font-black uppercase text-slate-500">
              <span>Score: {points} Pts</span>
              <span>Next: {citizenRank.nextTier}</span>
            </div>
            <RankProgressBar value={citizenRank.percent} colorClass={citizenRank.color} />
            {citizenRank.pointsNeeded > 0 ? (
              <span className="text-[8px] font-bold text-slate-400 uppercase mt-1 block leading-none">Needs {citizenRank.pointsNeeded} pts to level up</span>
            ) : (
              <span className="text-[8px] font-black text-emerald-600 uppercase mt-1 block leading-none">Max local credential achieved</span>
            )}
          </div>
        </div>

        {/* Eco Wallet Token Card */}
        <div className="neo-card bg-[#fef8e8] border-3 border-black p-5 shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff] flex flex-col justify-between h-36 hover:-translate-y-1 transition-all rounded-2xl">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-wide">Eco Wallet Balance</span>
            <div className="size-9 border-2 border-black bg-[#ffe500] rounded-xl flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_#000000]">
              <Coins className="w-5 h-5 text-black" />
            </div>
          </div>
          <div className="mt-2 flex items-end justify-between">
            <div className="leading-tight">
              <span className="text-3xl font-black block text-black font-mono">₹{tokens}</span>
              <span className="text-[9px] font-bold text-slate-500 uppercase block mt-0.5">Redeemable Credits</span>
            </div>
            <Link 
              href="/wallet" 
              className="text-[9px] font-black uppercase bg-black text-white hover:bg-slate-800 border-2 border-black px-2 py-1 rounded shadow-[1px_1px_0px_0px_#ffe500] transition-all flex items-center gap-0.5 leading-none shrink-0"
            >
              Redeem <ArrowRight className="w-2.5 h-2.5" />
            </Link>
          </div>
        </div>

        {/* Sentinel Incident Reports Card */}
        <div className="neo-card bg-[#fff1f2] border-3 border-black p-5 shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff] flex flex-col justify-between h-36 hover:-translate-y-1 transition-all rounded-2xl">
          <div className="flex items-start justify-between">
            <span className="text-[10px] font-black uppercase text-slate-500 tracking-wide">Incident Telemetry</span>
            <div className="size-9 border-2 border-black bg-[#ff5e8c] rounded-xl flex items-center justify-center shadow-[1.5px_1.5px_0px_0px_#000000]">
              <AlertTriangle className="w-5 h-5 text-black" />
            </div>
          </div>
          <div className="mt-2">
            <div className="flex gap-2">
              <div className="bg-white border-2 border-black px-2 py-0.5 rounded shadow-[1px_1px_0px_0px_#000000] text-center flex-1">
                <span className="text-sm font-black block leading-none font-mono text-amber-600">{reports.filter(r => r.status === "PENDING").length}</span>
                <span className="text-[7px] font-black uppercase text-slate-400 block mt-0.5">Pending</span>
              </div>
              <div className="bg-white border-2 border-black px-2 py-0.5 rounded shadow-[1px_1px_0px_0px_#000000] text-center flex-1">
                <span className="text-sm font-black block leading-none font-mono text-cyan-600">{reports.filter(r => r.status === "VERIFIED").length}</span>
                <span className="text-[7px] font-black uppercase text-slate-400 block mt-0.5">Verified</span>
              </div>
              <div className="bg-white border-2 border-black px-2 py-0.5 rounded shadow-[1px_1px_0px_0px_#000000] text-center flex-1">
                <span className="text-sm font-black block leading-none font-mono text-emerald-600">{reports.filter(r => r.status === "RESOLVED").length}</span>
                <span className="text-[7px] font-black uppercase text-slate-400 block mt-0.5">Closed</span>
              </div>
            </div>
            <span className="text-[8px] font-bold text-slate-400 uppercase block text-center mt-1.5 leading-none">
              Total reports submitted: {reports.length}
            </span>
          </div>
        </div>

      </div>

      {/* 3. DYNAMIC CONTENT MAIN GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT & CENTER COLUMN (2 COLS ON LG) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* DISTRICT ENVIRONMENTAL SENTINEL INTERACTIVE MODULE */}
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b-2 border-dashed border-slate-200 dark:border-slate-700 pb-4 mb-6 gap-3">
              <div>
                <h2 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2">
                  <Building className="w-5 h-5 text-blue-600" />
                  District Environmental Sentinel
                </h2>
                <p className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wide mt-1">
                  Select your residential node to query dynamic ecological indices and bulletins.
                </p>
              </div>
              
              {/* Custom Brutalist Pill Selector */}
              <div className="flex flex-wrap gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 border-2 border-black rounded-xl">
                {Object.keys(DISTRICT_SENTINELS).map((distKey) => (
                  <button
                    key={distKey}
                    type="button"
                    onClick={() => setSelectedDistrict(distKey)}
                    className={cn(
                      "px-3 py-1.5 text-[10px] font-black uppercase rounded-lg border-2 border-transparent transition-all leading-none",
                      selectedDistrict === distKey
                        ? "bg-black text-white dark:bg-white dark:text-black border-black"
                        : "text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-750"
                    )}
                  >
                    {distKey}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic District Stats Sub-Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              
              {/* Air Quality Index Metric */}
              <div className="border-3 border-black p-4.5 rounded-2xl bg-[#fafafa] dark:bg-slate-850 shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-black uppercase text-black dark:text-white">
                    <span>Air Quality</span>
                    <Wind className="w-4 h-4 text-blue-500" />
                  </div>
                  <div className="border border-dashed border-slate-200 my-1" />
                </div>
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-black text-black dark:text-white font-mono">{activeDistrictInfo.aqi}</span>
                    <span className="text-[10px] font-bold text-slate-400">AQI</span>
                  </div>
                  <div className={cn("inline-block text-[8px] font-black border-2 border-black px-1.5 py-0.5 rounded uppercase mt-2 shadow-[1px_1px_0px_0px_#000000]", activeDistrictInfo.aqiColor, "text-black")}>
                    {activeDistrictInfo.aqiStatus} Index
                  </div>
                </div>
                <p className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 leading-snug mt-1 border-t border-dashed border-slate-200 pt-2">
                  {activeDistrictInfo.aqiAdvisory}
                </p>
              </div>

              {/* Green Cover (NDVI %) Metric */}
              <div className="border-3 border-black p-4.5 rounded-2xl bg-[#fafafa] dark:bg-slate-850 shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-black uppercase text-black dark:text-white">
                    <span>Green Canopy</span>
                    <Trees className="w-4 h-4 text-emerald-500" />
                  </div>
                  <div className="border border-dashed border-slate-200 my-1" />
                </div>
                <div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-4xl font-black text-black dark:text-white font-mono">{activeDistrictInfo.greenCover}%</span>
                    <span className="text-[10px] font-bold text-slate-400">NDVI</span>
                  </div>
                  <GreenCoverProgressBar value={activeDistrictInfo.greenCover} target={activeDistrictInfo.greenTarget} />
                </div>
                <p className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 leading-snug border-t border-dashed border-slate-200 pt-2">
                  NDVI telemetry checks canopy density across rural and metropolitan zones.
                </p>
              </div>

              {/* Primary Risk Index Metric */}
              <div className="border-3 border-black p-4.5 rounded-2xl bg-[#fafafa] dark:bg-slate-850 shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] flex flex-col justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-black uppercase text-black dark:text-white">
                    <span>Critical Risk</span>
                    <Shield className="w-4 h-4 text-red-500" />
                  </div>
                  <div className="border border-dashed border-slate-200 my-1" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase text-black dark:text-white block truncate">
                    {activeDistrictInfo.primaryRiskName}
                  </span>
                  <RiskMeter value={activeDistrictInfo.primaryRiskValue} colorClass={activeDistrictInfo.primaryRiskColor} />
                </div>
                <p className="text-[9px] font-semibold text-slate-500 dark:text-slate-400 leading-snug border-t border-dashed border-slate-200 pt-2">
                  Active policy budgets and dynamic directives influence local risk buffers over time.
                </p>
              </div>

            </div>

            {/* Localized Administrative Community Bulletin */}
            <div className="bg-[#fffbeb] border-3 border-black p-4 rounded-xl shadow-[3px_3px_0px_0px_#000000] flex items-start gap-3 mt-6">
              <div className="size-7 bg-[#ffe500] border-2 border-black rounded-lg flex items-center justify-center shrink-0 shadow-[1px_1px_0px_0px_#000000]">
                <Clock className="w-4 h-4 text-black animate-spin" style={{ animationDuration: '6s' }} />
              </div>
              <div className="leading-tight">
                <span className="text-[10px] font-black uppercase text-amber-700 tracking-wider">ADMINISTRATIVE BULLETIN • {activeDistrictInfo.name}</span>
                <p className="text-xs font-bold text-slate-700 uppercase mt-1">
                  {activeDistrictInfo.bulletin}
                </p>
              </div>
            </div>

          </div>

          {/* CARBON FOOTPRINT CALCULATOR SIMULATOR & RECHARTS MONTHLY TREND */}
          <div className="neo-card bg-[#fdfbf7] dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            
            <div className="pb-4 mb-6 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2">
                  <Leaf className="w-5 h-5 text-emerald-500" />
                  Interactive Carbon Simulator & Monthly Trends
                </h2>
                <p className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wide mt-1">
                  Adjust parameter metrics to simulate dynamic emission projections over 6 months.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              
              {/* Inputs section */}
              <div className="space-y-5">
                <div className="space-y-2">
                  <label className="block text-xs font-black uppercase text-black dark:text-white tracking-wide">
                    Primary Transit Mode
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { id: "car", label: "Private Sedan" },
                      { id: "bike", label: "Motorbike" },
                      { id: "transit", label: "Metro / Bus" },
                      { id: "walk", label: "Walk / Cycle" }
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setTransportType(opt.id)}
                        className={cn(
                          "px-3 py-2.5 text-xs font-black uppercase border-2 border-black rounded-lg transition-all",
                          transportType === opt.id 
                            ? "bg-[#ffe500] text-black shadow-[2px_2px_0px_0px_#000000] dark:shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]"
                            : "bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700"
                        )}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-black uppercase text-black dark:text-white tracking-wide">
                      Monthly Electricity Load
                    </label>
                    <span className="text-xs font-black text-blue-700 bg-blue-50 border border-blue-200 px-1.5 py-0.5 rounded shrink-0">{electricityVal} kWh</span>
                  </div>
                  <input
                    type="range"
                    min="50"
                    max="800"
                    step="25"
                    value={electricityVal}
                    onChange={(e) => setElectricityVal(parseInt(e.target.value))}
                    className="w-full accent-black h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase leading-none">
                    <span>50 kWh (Eco)</span>
                    <span>800 kWh (Heavy Load)</span>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <label className="block text-xs font-black uppercase text-black dark:text-white tracking-wide">
                      Household Recycling Rate
                    </label>
                    <span className="text-xs font-black text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded shrink-0">{wasteRecycling}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    step="10"
                    value={wasteRecycling}
                    onChange={(e) => setWasteRecycling(parseInt(e.target.value))}
                    className="w-full accent-black h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer"
                  />
                  <div className="flex justify-between text-[9px] font-bold text-slate-400 uppercase leading-none">
                    <span>0% (Landfill)</span>
                    <span>100% (Zero-Waste)</span>
                  </div>
                </div>
              </div>

              {/* Calculator Output Section */}
              <div className="border-3 border-black p-5 rounded-2xl bg-white dark:bg-slate-800 shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff] flex flex-col justify-between gap-4">
                <div className="space-y-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Calculated Impact</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-4xl sm:text-5xl font-black text-black dark:text-white font-mono">{carbonCalculated}</span>
                    <span className="text-xs font-black uppercase text-slate-500">Tons CO₂e / yr</span>
                  </div>
                  <div className="border-2 border-black border-dashed my-2" />
                </div>

                {/* Grade display card */}
                <div className="space-y-3">
                  <div className={cn("border-2 border-black px-3 py-1.5 rounded-lg text-xs font-black uppercase text-center shadow-[2px_2px_0px_0px_#000000]", currentGrade.color, currentGrade.text)}>
                    {currentGrade.grade}
                  </div>
                  <p className="text-[11px] font-bold text-slate-600 dark:text-slate-300 leading-snug">
                    {currentGrade.desc}
                  </p>
                </div>

                <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 p-2.5 rounded-lg flex items-start gap-2">
                  <Info className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                  <p className="text-[9px] font-semibold text-slate-500 leading-tight">
                    *Based on average grid emission factors for West Bengal electricity lines. Complete actions in the checklist above to offset your footprints.
                  </p>
                </div>
              </div>

            </div>

            {/* Recharts AreaChart visual mapping */}
            <div className="border-t-2 border-dashed border-slate-200 dark:border-slate-700 pt-6 mt-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-black uppercase text-black dark:text-white">Projected Emissions curve</h3>
                  <p className="text-[9px] font-extrabold uppercase text-slate-400">6-Month trajectory analysis mapped dynamically to your inputs</p>
                </div>
                <span className="neo-badge bg-[#ffe500] text-black border-2 border-black text-[9px]">REAL-TIME UPDATE</span>
              </div>

              <div className="h-64 w-full bg-white dark:bg-slate-900 border-3 border-black p-2 rounded-2xl shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff]">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={emissionsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorEmissions" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#ff5e8c" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#ff5e8c" stopOpacity={0}/>
                      </linearGradient>
                      <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis 
                      dataKey="month" 
                      tick={{ fill: '#64748b', fontWeight: 'bold', fontSize: 10 }}
                      axisLine={{ stroke: '#000', strokeWidth: 2 }}
                    />
                    <YAxis 
                      tick={{ fill: '#64748b', fontWeight: 'bold', fontSize: 10 }}
                      axisLine={{ stroke: '#000', strokeWidth: 2 }}
                    />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: '#fff', 
                        border: '3px solid #000', 
                        borderRadius: '12px',
                        fontWeight: 'bold',
                        color: '#000',
                        fontSize: '11px'
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="emissions" 
                      stroke="#ff5e8c" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorEmissions)" 
                      name="Your Projection (kg CO₂)"
                    />
                    <Area 
                      type="monotone" 
                      dataKey="target" 
                      stroke="#10b981" 
                      strokeWidth={3}
                      fillOpacity={1} 
                      fill="url(#colorTarget)" 
                      name="Green Target (kg CO₂)"
                    />
                    <Legend wrapperStyle={{ fontSize: '10px', fontWeight: 'bold', marginTop: '10px' }} />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

          </div>

        </div>

        {/* RIGHT COLUMN: ECO-TICKS CHECKLIST + INCIDENT REPORT + REPORTS FEED */}
        <div className="space-y-8">
          
          {/* DAILY ECO CHECKLIST CARD */}
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            <div className="pb-4 mb-6 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-[#10b981]" />
                  Active Eco-Ticks
                </h2>
                <p className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wide mt-1">
                  Perform positive ecological actions to earn instant carbon points and wallet tokens.
                </p>
              </div>
              <div className="neo-badge bg-[#e2e8f0] dark:bg-slate-800 text-black dark:text-white border-2 border-black text-[10px] font-bold py-1">
                Done: {completedActions.length}/{ecoActions.length}
              </div>
            </div>

            <div className="space-y-4">
              {ecoActions.map((action) => {
                const isCompleted = completedActions.includes(action.id);
                return (
                  <div 
                    key={action.id}
                    onClick={() => handleActionToggle(action)}
                    className={cn(
                      "border-3 border-black p-4 rounded-xl shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] transition-all cursor-pointer flex items-start gap-4 hover:translate-y-[-1px] hover:shadow-[4px_4px_0px_0px_#000000] dark:hover:shadow-[4px_4px_0px_0px_#ffffff]",
                      isCompleted ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-600 dark:border-emerald-500" : "bg-white dark:bg-slate-900"
                    )}
                  >
                    <button className="shrink-0 mt-0.5" aria-label="Toggle action completion">
                      {isCompleted ? (
                        <div className="w-5.5 h-5.5 rounded-md border-2 border-emerald-600 dark:border-emerald-500 bg-emerald-500 text-white flex items-center justify-center">
                          <Check className="w-3.5 h-3.5 stroke-[4px]" />
                        </div>
                      ) : (
                        <div className="w-5.5 h-5.5 rounded-md border-2 border-black dark:border-white bg-slate-100 dark:bg-slate-800" />
                      )}
                    </button>

                    <div className="flex-1 space-y-1">
                      <p className={cn(
                        "text-xs font-black uppercase tracking-tight",
                        isCompleted ? "text-emerald-800 dark:text-emerald-200 line-through" : "text-black dark:text-white"
                      )}>
                        {action.label}
                      </p>
                      <div className="flex items-center gap-2">
                        <span className={cn(
                          "text-[9px] font-extrabold uppercase px-1.5 border border-black rounded-md",
                          action.category === "TRANSIT" && "bg-cyan-100 text-cyan-800",
                          action.category === "ENERGY" && "bg-amber-100 text-amber-800",
                          action.category === "WASTE" && "bg-purple-100 text-purple-800",
                          action.category === "COMMUNITY" && "bg-pink-100 text-pink-800",
                        )}>
                          {action.category}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-0.5">
                          <Plus className="w-3 h-3" /> {action.points} Pts
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 flex items-center gap-0.5">
                          <Plus className="w-3 h-3" /> ₹{action.tokens} Tokens
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* LOCALIZED CITIZEN REPORT CARD */}
          <div className="neo-card bg-[#fff0f3] border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] rounded-2xl">
            <h2 className="text-lg font-black uppercase text-black flex items-center gap-2">
              <Camera className="w-5 h-5 text-[#ff5e8c]" />
              Report Hazard
            </h2>
            <p className="text-[10px] font-extrabold uppercase text-slate-600 tracking-wide mt-1 pb-3 mb-4 border-b-2 border-dashed border-pink-300">
              Submit environmental hazards (e.g. municipal waterlogging, illegal waste mounds) to local administrators. Earns +50 tokens upon validation.
            </p>

            <form onSubmit={handleSubmitReport} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-black tracking-wide">
                  Select District Node
                </label>
                <select
                  value={reportDistrict}
                  onChange={(e) => {
                    setReportDistrict(e.target.value);
                    setCapturedPhotoName(undefined);
                  }}
                  className="w-full bg-white border-2 border-black p-2 font-bold text-xs uppercase outline-none focus:shadow-[2px_2px_0px_0px_#ff5e8c]"
                >
                  <option value="Kolkata">Kolkata (KMC)</option>
                  <option value="Darjeeling">Darjeeling (GTA)</option>
                  <option value="Purulia">Purulia District</option>
                  <option value="Sundarbans">Sundarbans Board</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-black tracking-wide">
                  Hazard Classification
                </label>
                <select
                  value={reportCategory}
                  onChange={(e) => setReportCategory(e.target.value)}
                  className="w-full bg-white border-2 border-black p-2 font-bold text-xs uppercase outline-none focus:shadow-[2px_2px_0px_0px_#ff5e8c]"
                >
                  <option value="Waterlogging">Monsoon Waterlogging</option>
                  <option value="Waste Overflow">Dhapa Landfill / Waste Overflow</option>
                  <option value="Embankment Leak">River Embankment Crack</option>
                  <option value="Air Pollution">Construction Dust Violation</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-[10px] font-black uppercase text-black tracking-wide">
                  Description & Landmark
                </label>
                <textarea
                  rows={3}
                  value={reportDesc}
                  onChange={(e) => setReportDesc(e.target.value)}
                  placeholder="Provide precise landmark details, severity, and any photo descriptions..."
                  className="w-full bg-white border-2 border-black p-2.5 font-bold text-xs outline-none focus:shadow-[2px_2px_0px_0px_#ff5e8c]"
                  required
                />
              </div>

              {/* Photo upload camera simulator buttons */}
              <div className="space-y-1.5">
                <span className="block text-[10px] font-black uppercase text-black tracking-wide">Evidence Landmark photo</span>
                
                {capturedPhotoName ? (
                  <div className="border-2 border-dashed border-emerald-500 bg-emerald-50 p-2.5 rounded-lg flex items-center justify-between text-xs font-bold text-emerald-800">
                    <span className="truncate max-w-[200px]">✓ {capturedPhotoName}</span>
                    <button 
                      type="button" 
                      onClick={() => setCapturedPhotoName(undefined)}
                      className="text-[9px] font-black uppercase underline hover:text-red-700"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={triggerCameraSnap}
                    disabled={cameraLoading}
                    className="w-full border-2 border-dashed border-black bg-white hover:bg-slate-50 py-2.5 flex items-center justify-center gap-1.5 text-xs font-black uppercase transition-all disabled:opacity-50"
                  >
                    {cameraLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-black" />
                        Accessing Camera Device...
                      </>
                    ) : (
                      <>
                        <Camera className="w-4 h-4 text-[#ff5e8c]" />
                        Capture Landmark Photo
                      </>
                    )}
                  </button>
                )}
              </div>

              {showReportSuccess && (
                <div className="bg-emerald-500 border-2 border-black text-white p-2.5 font-black text-[10px] uppercase shadow-[2px_2px_0px_0px_#000000] flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  Hazard recorded! Awarded +50 Pts & Tokens! Auto-verifying...
                </div>
              )}

              <button 
                type="submit"
                className="w-full bg-[#ff5e8c] text-white font-black uppercase tracking-widest text-xs py-3 border-3 border-black shadow-[3px_3px_0px_0px_#000000] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all active:translate-y-[3px] active:shadow-none flex items-center justify-center gap-2"
              >
                <Send className="w-3.5 h-3.5" /> Submit Report
              </button>
            </form>
          </div>

          {/* CITIZEN REPORTS LIST */}
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            <h2 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2 pb-3 mb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700">
              <Building className="w-4 h-4 text-blue-500" />
              Active Node Reports ({reports.length})
            </h2>

            <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1 [scrollbar-width:thin]">
              {reports.length === 0 ? (
                <p className="text-[10px] font-bold text-slate-400 uppercase text-center py-4">No reports recorded.</p>
              ) : (
                reports.map((rep) => (
                  <div key={rep.id} className="border-2 border-black p-3 bg-[#fdfbf7] dark:bg-slate-800 rounded-xl space-y-1.5 shadow-[2px_2px_0px_0px_#000000] dark:shadow-[2px_2px_0px_0px_#ffffff]">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black uppercase text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-1.5 py-0.5 border border-blue-200 dark:border-blue-800 rounded">
                        {rep.district}
                      </span>
                      <span className={cn(
                        "text-[8px] font-black uppercase px-1.5 py-0.5 border rounded-full",
                        rep.status === "PENDING" && "bg-amber-100 text-amber-800 border-amber-300",
                        rep.status === "VERIFIED" && "bg-cyan-100 text-cyan-800 border-cyan-300",
                        rep.status === "RESOLVED" && "bg-emerald-100 text-emerald-800 border-emerald-300",
                      )}>
                        {rep.status}
                      </span>
                    </div>
                    
                    <h4 className="text-xs font-black uppercase text-black dark:text-white truncate">
                      {rep.category}
                    </h4>
                    
                    <p className="text-[10px] font-medium text-slate-600 dark:text-slate-300 leading-tight">
                      {rep.description}
                    </p>

                    {rep.photoAttached && (
                      <div className="text-[8px] font-black text-slate-500 uppercase bg-slate-100 dark:bg-slate-700 px-1 py-0.5 rounded inline-flex items-center gap-1 mt-1 leading-none">
                        <Camera className="w-2.5 h-2.5 text-slate-500" /> Photo attached: {rep.photoAttached}
                      </div>
                    )}

                    <div className="text-[8px] font-semibold text-slate-400 uppercase pt-1">
                      Reported: {rep.timestamp}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* LEADERBOARD SNIPPET CARD */}
          <div className="neo-card bg-[#e9d5ff] border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] rounded-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b-2 border-dashed border-[#c084fc]">
              <h2 className="text-sm font-black uppercase text-black flex items-center gap-2">
                <Award className="w-4 h-4 text-purple-600 animate-bounce" />
                Active Leaderboard
              </h2>
              <Link href="/rankings" className="text-[10px] font-black uppercase text-purple-700 hover:underline flex items-center gap-0.5">
                View All <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2">
              {[
                { rank: 1, name: "Dr. Sagnik Sen", points: 840, district: "Kolkata", avatarColor: "bg-[#ffe500]" },
                { rank: 2, name: "Priya Banerjee", points: 760, district: "Darjeeling", avatarColor: "bg-[#ff5e8c]" },
                { rank: 3, name: "Amitava Roy", points: 690, district: "Purulia", avatarColor: "bg-[#06b6d4]" },
              ].map((leader) => (
                <div key={leader.rank} className="flex items-center justify-between border-2 border-black p-2 bg-white rounded-lg shadow-[2px_2px_0px_0px_#000000]">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-black w-4">{leader.rank}</span>
                    <div className={cn("size-6 rounded-full border border-black flex items-center justify-center text-[10px] font-black text-black shrink-0", leader.avatarColor)}>
                      {leader.name.split(" ").pop()?.charAt(0)}
                    </div>
                    <div className="leading-tight">
                      <span className="text-[10px] font-black block text-black truncate max-w-[120px]">{leader.name}</span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase">{leader.district}</span>
                    </div>
                  </div>
                  <span className="text-[10px] font-black text-black">{leader.points} pts</span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
