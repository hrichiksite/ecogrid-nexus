"use client";

import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  BarChart,
  Bar,
  AreaChart,
  Area
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  Flame,
  Droplets,
  Thermometer,
  Trees,
  Wind,
  Shield,
  Layers,
  Award,
  ChevronRight,
  RefreshCw,
  Terminal,
  Activity,
  MapPin,
  Clock,
  Radio,
  FileText,
  DollarSign
} from "lucide-react";
import { cn } from "@/lib/utils";
import PublicDashboard from "@/components/dashboard/PublicDashboard";

// Types
interface DistrictData {
  id: string;
  name: string;
  authority: string;
  headlineRisk: string;
  aqi: number;
  floodRisk: number;
  greenCover: number;
  criticalFactor: string;
  criticalValue: string;
  metrics: {
    label: string;
    value: string;
    icon: any;
    baseTrend: string;
  }[];
  policies: {
    id: string;
    label: string;
    description: string;
    impact: string;
  }[];
  monthlyEmissions: { month: string; emissions: number; target: number }[];
  riskComposition: { category: string; value: number; color: string }[];
}

// West Bengal district-specific mock database
const WEST_BENGAL_DISTRICTS: Record<string, DistrictData> = {
  kolkata: {
    id: "kolkata",
    name: "Kolkata (KMC)",
    authority: "Kolkata Municipal Corporation",
    headlineRisk: "Monsoon Waterlogging & Landfill Methane",
    aqi: 142,
    floodRisk: 82,
    greenCover: 12.5,
    criticalFactor: "Wetland Health Index",
    criticalValue: "68%",
    metrics: [
      { label: "Waterlogging Risk", value: "82%", icon: Droplets, baseTrend: "+4.2%" },
      { label: "Concrete Coverage", value: "87.5%", icon: Thermometer, baseTrend: "+0.8%" },
      { label: "Wetland Degradation", value: "68%", icon: Trees, baseTrend: "+1.2%" },
      { label: "Dhapa Methane Leak", value: "4.2x LEL", icon: Flame, baseTrend: "+12%" }
    ],
    policies: [
      {
        id: "kol_pumps",
        label: "Deploy Thanthania Storm Pumps",
        description: "Deploy 12 extra heavy-duty storm water-evacuation pumps in critical waterlogged sub-wards.",
        impact: "Cuts Waterlogging Risk by 34%"
      },
      {
        id: "kol_dhapa",
        label: "Bioremediate Dhapa Methane",
        description: "Install active gas extraction vents and bio-caps to curb spontaneous combustion events at Dhapa.",
        impact: "Reduces landfill methane level spike by 45%"
      },
      {
        id: "kol_coolroofs",
        label: "Cool Roof Albedo Directive",
        description: "Enact property tax rebates for high-albedo paint coating on congested North Kolkata tenement roofs.",
        impact: "Reduces local microclimate heat by up to 3.2°C"
      }
    ],
    monthlyEmissions: [
      { month: "Jan", emissions: 1450, target: 1100 },
      { month: "Feb", emissions: 1390, target: 1100 },
      { month: "Mar", emissions: 1300, target: 1100 },
      { month: "Apr", emissions: 1250, target: 1100 },
      { month: "May", emissions: 1180, target: 1100 },
      { month: "Jun", emissions: 1120, target: 1100 }
    ],
    riskComposition: [
      { category: "Waterlogging", value: 40, color: "#06b6d4" },
      { category: "Landfill Fire", value: 25, color: "#ff5e8c" },
      { category: "Heat Islands", value: 20, color: "#f97316" },
      { category: "Air Pollution", value: 15, color: "#ffe500" }
    ]
  },
  darjeeling: {
    id: "darjeeling",
    name: "Darjeeling (GTA)",
    authority: "Gorkhaland Territorial Administration",
    headlineRisk: "Slope Shear Failure & Spring Flow Collapse",
    aqi: 48,
    floodRisk: 15,
    greenCover: 54.2,
    criticalFactor: "Slope Shear Risk",
    criticalValue: "78%",
    metrics: [
      { label: "Landslide Risk Index", value: "78/100", icon: AlertTriangle, baseTrend: "+5.1%" },
      { label: "Active Jhora Flow Rate", value: "42%", icon: Droplets, baseTrend: "-8.4%" },
      { label: "Himalayan Forest Loss", value: "1.4%", icon: Trees, baseTrend: "+2.1%" },
      { label: "Tea microclimate shift", value: "+1.8°C", icon: Thermometer, baseTrend: "+0.4°C" }
    ],
    policies: [
      {
        id: "dar_geogrid",
        label: "NH-55 Slope Geogrid Arrays",
        description: "Deploy steel-mesh geogrids, ground anchors, and hydro-seeding along active slip zones.",
        impact: "Cuts key landslide shear risk by 35%"
      },
      {
        id: "dar_springs",
        label: "Dhara Vikas Jhora Recharge",
        description: "Excavate community retention pits and stone trenches to restore natural drinking spring flows.",
        impact: "Improves active Himalayan water yields by 28%"
      },
      {
        id: "dar_floors",
        label: "Slope Structural Height Cap",
        description: "Restrict buildings exceeding 3 storeys without geo-technical slope integrity certificates.",
        impact: "Reduces urban landslide vulnerabilities by 18%"
      }
    ],
    monthlyEmissions: [
      { month: "Jan", emissions: 310, target: 350 },
      { month: "Feb", emissions: 340, target: 350 },
      { month: "Mar", emissions: 350, target: 350 },
      { month: "Apr", emissions: 380, target: 350 },
      { month: "May", emissions: 395, target: 350 },
      { month: "Jun", emissions: 360, target: 350 }
    ],
    riskComposition: [
      { category: "Landslides", value: 45, color: "#ff5e8c" },
      { category: "Water Scarcity", value: 30, color: "#06b6d4" },
      { category: "Deforestation", value: 15, color: "#10b981" },
      { category: "Soil Erosion", value: 10, color: "#f97316" }
    ]
  },
  purulia: {
    id: "purulia",
    name: "Purulia District",
    authority: "Purulia Zilla Parishad",
    headlineRisk: "Prolonged Droughts & Deep Aquifer Drying",
    aqi: 98,
    floodRisk: 8,
    greenCover: 18.2,
    criticalFactor: "Soil Water Deficit",
    criticalValue: "88%",
    metrics: [
      { label: "Soil Moisture Deficit", value: "88%", icon: AlertTriangle, baseTrend: "+6.5%" },
      { label: "Borewell Aquifer Depth", value: "180m", icon: Droplets, baseTrend: "-5.2%" },
      { label: "Seasonal Heatwave Days", value: "22 days", icon: Thermometer, baseTrend: "+18%" },
      { label: "Arid Red Soil Wasteland", value: "28.4%", icon: Trees, baseTrend: "+1.2%" }
    ],
    policies: [
      {
        id: "pur_ponds",
        label: "Excavate 150 'Hafur' Ponds",
        description: "Construct small agricultural runoff collection basins in sub-arid village quadrants.",
        impact: "Boosts shallow aquifer water recharge by 30%"
      },
      {
        id: "pur_drip",
        label: "Drip Irrigation Direct Subsidy",
        description: "Initiate 90% direct-cost subsidies for micro-drip setups to eliminate heavy crop flooding.",
        impact: "Protects deep groundwater reserve consumption by 25%"
      },
      {
        id: "pur_shelters",
        label: "Solar Evaporative Cool Havens",
        description: "Establish decentralized shade oases with active cooling systems in high-exposure rural markets.",
        impact: "Cuts emergency summer heatstroke admittances by 40%"
      }
    ],
    monthlyEmissions: [
      { month: "Jan", emissions: 850, target: 800 },
      { month: "Feb", emissions: 820, target: 800 },
      { month: "Mar", emissions: 890, target: 800 },
      { month: "Apr", emissions: 940, target: 800 },
      { month: "May", emissions: 980, target: 800 },
      { month: "Jun", emissions: 910, target: 800 }
    ],
    riskComposition: [
      { category: "Drought", value: 50, color: "#f97316" },
      { category: "Heat Stress", value: 30, color: "#ff5e8c" },
      { category: "Water Scarcity", value: 12, color: "#06b6d4" },
      { category: "Crop Failure", value: 8, color: "#ffe500" }
    ]
  },
  sundarbans: {
    id: "sundarbans",
    name: "Sundarbans (S24 Pgs)",
    authority: "Sundarbans Development Board",
    headlineRisk: "Salinity Intrusion & Mud Dyke Breaches",
    aqi: 52,
    floodRisk: 92,
    greenCover: 68.4,
    criticalFactor: "Groundwater Salinity (EC)",
    criticalValue: "12 dS/m",
    metrics: [
      { label: "Cyclone Surge Risk", value: "92%", icon: AlertTriangle, baseTrend: "+7.8%" },
      { label: "Groundwater EC Salinity", value: "12 dS/m", icon: Droplets, baseTrend: "+4.1%" },
      { label: "Mangrove Shield Health", value: "64%", icon: Trees, baseTrend: "-3.2%" },
      { label: "Mud Dyke Breach Index", value: "85%", icon: Shield, baseTrend: "+8.4%" }
    ],
    policies: [
      {
        id: "sun_dykes",
        label: "Reinforce Gosaba Mud Dykes",
        description: "Reconstruct porous river banks with high-strength geotextile wraps and stone boulders.",
        impact: "Cuts cyclonic high-tide flood ingress by 45%"
      },
      {
        id: "sun_mangrove",
        label: "Mangrove Shield Afforestation",
        description: "Plant heavy, deep-root mangrove seedlings along exposed tidal lines for kinetic barrier protection.",
        impact: "Absorbs surge impact velocity and increases density index by 12%"
      },
      {
        id: "sun_rice",
        label: "Saline-Tolerant Seed Supply",
        description: "Procure and supply 'Nona Bokra' high-yield saline paddy seeds to salt-degraded farm fields.",
        impact: "Saves seasonal crop harvest losses by 10%"
      }
    ],
    monthlyEmissions: [
      { month: "Jan", emissions: 190, target: 200 },
      { month: "Feb", emissions: 210, target: 200 },
      { month: "Mar", emissions: 230, target: 200 },
      { month: "Apr", emissions: 250, target: 200 },
      { month: "May", emissions: 260, target: 200 },
      { month: "Jun", emissions: 210, target: 200 }
    ],
    riskComposition: [
      { category: "Cyclones", value: 45, color: "#ff5e8c" },
      { category: "Salinity Intrusion", value: 30, color: "#06b6d4" },
      { category: "Embankment Breach", value: 15, color: "#f97316" },
      { category: "Habitat Loss", value: 10, color: "#10b981" }
    ]
  }
};

// Custom premium progress bar representing skill-graph style visual
function BrutalistProgressBar({ value, colorClass }: { value: number; colorClass: string }) {
  return (
    <div className="w-full">
      <div className="relative w-full h-5 border-[3px] border-black dark:border-white bg-muted dark:bg-slate-800 rounded-xl overflow-hidden shadow-[2px_2px_0px_rgba(0,0,0,1)] dark:shadow-[2px_2px_0px_rgba(255,255,255,1)] flex items-center">
        <div
          className={cn("h-full border-r-[3px] border-black dark:border-white transition-all duration-700 ease-out", colorClass)}
          style={{ width: `${value}%` }}
        />
      </div>
    </div>
  );
}
export default function DashboardPage() {
  const [mounted, setMounted] = useState<boolean>(false);
  const [isAdmin, setIsAdmin] = useState<boolean>(true);
  const [activeDistrict, setActiveDistrict] = useState<string>("kolkata");
  const [activePolicies, setActivePolicies] = useState<Record<string, boolean>>({});
  const [userEmail, setUserEmail] = useState<string>("");
  const [activeAlerts, setActiveAlerts] = useState<any[]>([]);

  // Budget Allocation in ₹ Crores (Max: 500)
  const [budgetEmergency, setBudgetEmergency] = useState<number>(125);
  const [budgetGreen, setBudgetGreen] = useState<number>(125);
  const [budgetWater, setBudgetWater] = useState<number>(125);
  const [budgetPolicy, setBudgetPolicy] = useState<number>(125);

  const [emergencyActive, setEmergencyActive] = useState<boolean>(false);
  const [showEmergencyModal, setShowEmergencyModal] = useState<boolean>(false);

  // Sync user context on mount
  useEffect(() => {
    setMounted(true);
    const auth = window.localStorage.getItem("ecogrid_auth");
    if (auth) {
      try {
        const parsed = JSON.parse(auth);
        if (parsed?.email) {
          setUserEmail(parsed.email);
        }
        setIsAdmin(parsed?.isAdmin !== undefined ? parsed.isAdmin : true);
      } catch {
        setUserEmail("");
        setIsAdmin(true);
      }
    }
  }, []);

  const currentDistrict = WEST_BENGAL_DISTRICTS[activeDistrict];

  // Dynamic system telemetry feed simulation
  useEffect(() => {
    if (!currentDistrict) return;

    // Load initial district specific logs
    const initialLogs = currentDistrict.id === "kolkata" ? [
      { text: "Dhapa methane detector reporting 4.2% LEL threshold bypass.", time: "2m ago", type: "alert" },
      { text: "North Kolkata concrete surface temperatures registered peak at 44.5°C.", time: "1h ago", type: "warn" },
      { text: "Thanthania storm pumping ward silt trap reports capacity at 92%.", time: "3h ago", type: "warn" },
      { text: "East Kolkata wetlands Sector C chemical composition is stable.", time: "1d ago", type: "nominal" }
    ] : currentDistrict.id === "darjeeling" ? [
      { text: "Inclinometer active shift of 12mm registered along Rohini Road Highway.", time: "4m ago", type: "alert" },
      { text: "Jhora spring recharge basin reports active flow rates below 2.4L/min.", time: "12m ago", type: "alert" },
      { text: "Shifting microclimate trends detected at high altitude tea plantations.", time: "2h ago", type: "warn" },
      { text: "Tiger Hill satellite visual check confirms dense pine canopy intact.", time: "1d ago", type: "nominal" }
    ] : currentDistrict.id === "purulia" ? [
      { text: "Groundwater depth telemetry registering at 182m near aridity blocks.", time: "6m ago", type: "alert" },
      { text: "Active agricultural quadrants record critical soil saturation depth at 9%.", time: "45m ago", type: "alert" },
      { text: "Summer market heat clinics active; emergency hydration stations fully deployed.", time: "3h ago", type: "nominal" },
      { text: "Bandwan check-dam water logging depth registered nominal recovery levels.", time: "1d ago", type: "nominal" }
    ] : [
      { text: "Gosaba high tide sensors register active swell water levels peaking at 1.85m.", time: "1m ago", type: "alert" },
      { text: "Soil chemical EC levels peaked at 12.8 dS/m inside Gosaba agricultural plots.", time: "20m ago", type: "alert" },
      { text: "Embankment radar displays high high-tide wave surge velocities.", time: "1h ago", type: "warn" },
      { text: "Lidar scan checks register a 2.3% density buffer increase in new mangrove afforestation grids.", time: "1d ago", type: "nominal" }
    ];

    setActiveAlerts(initialLogs);
  }, [activeDistrict]);

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest text-xs">
        Loading System Node...
      </div>
    );
  }

  if (!isAdmin) {
    return <PublicDashboard userEmail={userEmail} />;
  }

  // Handle directive click
  const togglePolicy = (policyId: string) => {
    const isNowActive = !activePolicies[policyId];
    setActivePolicies((prev) => ({
      ...prev,
      [policyId]: isNowActive
    }));

    const policy = currentDistrict.policies.find((p) => p.id === policyId);
    if (policy) {
      const newLog = {
        text: `ADMIN: '${policy.label}' ${isNowActive ? "ENACTED & DIRECTED" : "RESCINDED"}. Running system outcome projections.`,
        time: "Just now",
        type: "admin"
      };
      setActiveAlerts((prev) => [newLog, ...prev.slice(0, 5)]);
    }
  };

  const resetSandbox = () => {
    setActivePolicies({});
    setBudgetEmergency(125);
    setBudgetGreen(125);
    setBudgetWater(125);
    setBudgetPolicy(125);
    setEmergencyActive(false);

    const newLog = {
      text: "SYSTEM ACTION: Reset sandbox. All directives returned to draft, budgets re-balanced.",
      time: "Just now",
      type: "admin"
    };
    setActiveAlerts((prev) => [newLog, ...prev.slice(0, 5)]);
  };

  const handleEmergencyClick = () => {
    if (emergencyActive) {
      // Deactivate directly
      setEmergencyActive(false);
      setBudgetEmergency(125);
      setBudgetWater(125);
      setBudgetGreen(125);
      setBudgetPolicy(125);
      const newLog = {
        text: "SYSTEM ACTION: State of Emergency deactivated. Budgets returned to baseline.",
        time: "Just now",
        type: "alert"
      };
      setActiveAlerts((prev) => [newLog, ...prev.slice(0, 5)]);
    } else {
      // Show confirmation modal
      setShowEmergencyModal(true);
    }
  };

  const confirmEmergency = () => {
    setShowEmergencyModal(false);
    setEmergencyActive(true);
    setBudgetEmergency(250);
    setBudgetWater(150);
    setBudgetGreen(50);
    setBudgetPolicy(50);
    const newLog = {
      text: "🚨 CRITICAL ORDER: State of Environmental Emergency activated. Reallocating capital to Emergency Response.",
      time: "Just now",
      type: "alert"
    };
    setActiveAlerts((prev) => [newLog, ...prev.slice(0, 5)]);
  };

  // Math Outcome Calculations
  const totalAllocated = budgetEmergency + budgetGreen + budgetWater + budgetPolicy;
  const maxBudget = 500;
  const isOverBudget = totalAllocated > maxBudget;
  const isBudgetPerfect = totalAllocated === maxBudget;

  // 1. Resilience index output math
  const getResilienceValue = () => {
    let score = 55;

    // Check budget balances impact
    const deviation = Math.abs(budgetEmergency - 125) +
      Math.abs(budgetGreen - 125) +
      Math.abs(budgetWater - 125) +
      Math.abs(budgetPolicy - 125);

    // Balanced configuration adds up to 20%
    const budgetBonus = Math.max(0, 20 - (deviation * 0.05));
    score += budgetBonus;

    // Policy checklists add direct score boosts
    let activeCount = 0;
    currentDistrict.policies.forEach((p) => {
      if (activePolicies[p.id]) activeCount++;
    });
    score += activeCount * 8.5;

    if (emergencyActive) score += 5; // Direct crisis mobilization boost

    return Math.min(98, Math.max(10, Math.round(score)));
  };

  // 2. Dynamic calculated primary hazard risk percentage
  const getCalculatedRisk = () => {
    let risk = currentDistrict.floodRisk;

    if (activeDistrict === "kolkata") {
      if (activePolicies["kol_pumps"]) risk -= 34;
      if (activePolicies["kol_dhapa"]) risk -= 10;
      if (activePolicies["kol_coolroofs"]) risk -= 8;
    } else if (activeDistrict === "darjeeling") {
      risk = 78; // Landslide Index
      if (activePolicies["dar_geogrid"]) risk -= 35;
      if (activePolicies["dar_springs"]) risk -= 12;
      if (activePolicies["dar_floors"]) risk -= 18;
    } else if (activeDistrict === "purulia") {
      risk = 88; // Soil moisture deficit
      if (activePolicies["pur_ponds"]) risk -= 30;
      if (activePolicies["pur_drip"]) risk -= 25;
      if (activePolicies["pur_shelters"]) risk -= 10;
    } else if (activeDistrict === "sundarbans") {
      risk = 92; // Surge breach index
      if (activePolicies["sun_dykes"]) risk -= 45;
      if (activePolicies["sun_mangrove"]) risk -= 20;
      if (activePolicies["sun_rice"]) risk -= 10;
    }

    // Capital modifiers: heavy capital buffers mitigate hazard indices
    const capModifier = (budgetGreen + budgetWater) / 250;
    const finalRisk = Math.max(5, Math.round(risk / (capModifier > 0 ? capModifier : 0.5)));

    return Math.min(99, finalRisk);
  };

  // 3. Carbon Offset annually projected
  const getCarbonOffsetValue = () => {
    let offset = 1420;
    offset += (budgetGreen - 125) * 2.5;
    offset += (budgetPolicy - 125) * 1.5;

    currentDistrict.policies.forEach((p) => {
      if (activePolicies[p.id]) offset += 180;
    });

    return Math.max(100, Math.round(offset));
  };

  const dynamicResilience = getResilienceValue();
  const dynamicRisk = getCalculatedRisk();
  const dynamicOffset = getCarbonOffsetValue();

  // Dynamic comparative chart outcome math based on checked policies
  const getEmissionsData = () => {
    let multiplier = 1.0;
    let checkedCount = 0;
    currentDistrict.policies.forEach((p) => {
      if (activePolicies[p.id]) checkedCount++;
    });

    multiplier -= (checkedCount * 0.08); // 8% per checked directive
    multiplier -= (budgetGreen - 125) * 0.0005; // Green budget impact

    return currentDistrict.monthlyEmissions.map((item) => ({
      ...item,
      emissions: Math.round(item.emissions * multiplier)
    }));
  };

  const activeEmissions = getEmissionsData();

  // Dynamic percentage trend for the top cards
  const getMetricTrend = (idx: number) => {
    if (activeDistrict === "kolkata") {
      if (idx === 0) return activePolicies["kol_pumps"] ? { val: "-34%", bad: false } : { val: "+4.2%", bad: true };
      if (idx === 1) return { val: "+0.8%", bad: true };
      if (idx === 2) return activePolicies["kol_coolroofs"] ? { val: "+2.0%", bad: false } : { val: "-1.2%", bad: true };
      if (idx === 3) return activePolicies["kol_dhapa"] ? { val: "-45%", bad: false } : { val: "+12%", bad: true };
    } else if (activeDistrict === "darjeeling") {
      if (idx === 0) return activePolicies["dar_geogrid"] ? { val: "-35%", bad: false } : { val: "+5.1%", bad: true };
      if (idx === 1) return activePolicies["dar_springs"] ? { val: "+28%", bad: false } : { val: "-8.4%", bad: true };
      if (idx === 2) return activePolicies["dar_floors"] ? { val: "-14%", bad: false } : { val: "+2.1%", bad: true };
      if (idx === 3) return { val: "+0.4°C", bad: true };
    } else if (activeDistrict === "purulia") {
      if (idx === 0) return activePolicies["pur_ponds"] ? { val: "-30%", bad: false } : { val: "+6.5%", bad: true };
      if (idx === 1) return activePolicies["pur_drip"] ? { val: "+15%", bad: false } : { val: "-5.2%", bad: true };
      if (idx === 2) return activePolicies["pur_shelters"] ? { val: "-40%", bad: false } : { val: "+18%", bad: true };
      if (idx === 3) return { val: "+1.2%", bad: true };
    } else {
      if (idx === 0) return activePolicies["sun_dykes"] ? { val: "-45%", bad: false } : { val: "+7.8%", bad: true };
      if (idx === 1) return activePolicies["sun_rice"] ? { val: "-10%", bad: false } : { val: "+4.1%", bad: true };
      if (idx === 2) return activePolicies["sun_mangrove"] ? { val: "+12%", bad: false } : { val: "-3.2%", bad: true };
      if (idx === 3) return activePolicies["sun_dykes"] ? { val: "-65%", bad: false } : { val: "+8.4%", bad: true };
    }
    return { val: "0%", bad: false };
  };

  // Skill Graph representation metrics (West Bengal Climate Preparedness Metrics)
  const getSkillGraphMetrics = () => {
    let eEvac = 75; // Emergency Evacuation
    let mShield = currentDistrict.greenCover; // Mangrove / Canopy density
    let sStab = 60; // Slope Shear stabilization
    let aLevel = 50; // Aquifer recharge health
    let pCompliance = 40; // Administrative policy compliance

    // Alter according to states
    eEvac += (budgetEmergency - 125) * 0.1;
    if (emergencyActive) eEvac += 15;

    mShield += (budgetGreen - 125) * 0.15;
    if (activePolicies["sun_mangrove"] || activePolicies["pur_ponds"] || activePolicies["dar_springs"]) mShield += 12;

    sStab += (budgetWater - 125) * 0.1;
    if (activePolicies["dar_geogrid"] || activePolicies["sun_dykes"]) sStab += 20;

    aLevel += (budgetWater - 125) * 0.15;
    if (activePolicies["pur_drip"] || activePolicies["pur_ponds"]) aLevel += 18;

    let checkedCount = 0;
    currentDistrict.policies.forEach((p) => {
      if (activePolicies[p.id]) checkedCount++;
    });
    pCompliance += checkedCount * 18;

    return [
      { name: "Emergency Evacuation Safeguards", val: Math.min(96, Math.max(10, Math.round(eEvac))), color: "bg-[#06b6d4]" },
      { name: "Mangrove & Urban Canopy Health", val: Math.min(98, Math.max(10, Math.round(mShield))), color: "bg-[#ff5e8c]" },
      { name: "Infrastructure & Slope Stabilization", val: Math.min(95, Math.max(10, Math.round(sStab))), color: "bg-[#10b981]" },
      { name: "Aquifer Buffer & Water Security", val: Math.min(94, Math.max(10, Math.round(aLevel))), color: "bg-[#a78bfa]" },
      { name: "Local Directives Compliance Index", val: Math.min(97, Math.max(10, Math.round(pCompliance))), color: "bg-[#ffe500]" },
      { name: "Municipal Emergency Response Fund", val: Math.min(99, Math.max(10, Math.round((budgetEmergency / 250) * 100))), color: "bg-[#f97316]" }
    ];
  };

  const skillMetrics = getSkillGraphMetrics();

  return (
    <div className={cn(
      "space-y-10 select-none pb-8 animate-[fadeIn_0.5s_ease_out] transition-colors duration-500 rounded-2xl",
      emergencyActive && "bg-red-100 dark:bg-red-950/40 ring-4 ring-red-500 ring-inset p-4"
    )}>
      {/* EMERGENCY CONFIRMATION MODAL */}
      {showEmergencyModal && (
        <div className="fixed inset-0 z-[999] flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => setShowEmergencyModal(false)}>
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-8 shadow-[8px_8px_0px_0px_#000000] max-w-md w-full mx-4 animate-[fadeIn_0.2s_ease_out]" onClick={(e) => e.stopPropagation()} style={{ backgroundColor: '#fef2f2' }}>
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-red-600 rounded-full border-4 border-black shadow-[3px_3px_0px_0px_#000000] mb-4">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-2xl font-black uppercase text-black dark:text-white">CONFIRM EMERGENCY</h2>
              <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mt-2">
                This action will reallocate all budgets to emergency response protocols.
              </p>
            </div>
            <div className="bg-red-100 border-3 border-black p-3 mb-6 text-xs font-black text-red-800 uppercase">
              ⚠️ Emergency budgets will shift to ₹250 Cr (Emergency), ₹150 Cr (Water), ₹50 Cr (Green), ₹50 Cr (Policy).
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEmergencyModal(false)}
                className="flex-1 py-3 font-black uppercase text-sm border-3 border-black bg-white text-black shadow-[3px_3px_0px_0px_#000000] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all"
              >
                Cancel
              </button>
              <button
                onClick={confirmEmergency}
                className="flex-1 py-3 font-black uppercase text-sm border-3 border-black bg-red-600 text-white shadow-[3px_3px_0px_0px_#000000] hover:translate-y-[1px] hover:shadow-[2px_2px_0px_0px_#000000] transition-all hover:bg-red-700"
              >
                DECLARE EMERGENCY
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BRAND NEW PREMIUM SIDEBAR-ALIGNED HEADER */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 pb-6 border-b-3 border-black dark:border-white">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="neo-badge bg-[#ffe500] text-black border-2 border-black font-black text-[10px]">
              WEST BENGAL DISASTER COCKPIT 🇮🇳
            </span>
            <span className="flex items-center gap-1 text-[11px] font-black text-slate-500 uppercase">
              <Clock className="w-3.5 h-3.5" />
              {userEmail ? userEmail.toUpperCase() : "WB.CLIMATE.ADMIN@NIC.IN"}
            </span>
          </div>
          <h1 className="text-4xl md:text-5xl font-black uppercase tracking-tight text-black dark:text-white leading-none">
            Dashboard
          </h1>
          <p className="text-slate-600 dark:text-slate-400 font-extrabold uppercase text-xs tracking-wider mt-2">
            Welcome back, Environmental Administrator 🔥
          </p>
        </div>

        {/* Action Buttons styled like top right buttons in screenshot */}
        <div className="flex flex-wrap items-center gap-3.5">
          <button
            onClick={handleEmergencyClick}
            className={cn(
              "neo-btn text-xs font-black py-3 px-5 transition-all text-white border-3 border-black shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] rounded-xl hover:translate-y-[-1px] bg-red-600 hover:bg-red-700",
              emergencyActive && "animate-pulse shadow-[1px_1px_0px_0px_#000000]"
            )}
          >
            {emergencyActive ? "⚠️ EMERGENCY DEPLOYED" : "🚨 STATE OF EMERGENCY"}
          </button>
          <button
            onClick={resetSandbox}
            className="neo-btn text-xs font-black py-3 px-5 bg-[#ffe500] text-black border-3 border-black shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] rounded-xl hover:translate-y-[-1px]"
          >
            RESET SANDBOX
          </button>
        </div>
      </div>

      {/* METRIC STAT CARDS (ROW 2 - HORIZONTAL AND PREMIUM ROUNDED AS REFERENCED) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {currentDistrict.metrics.map((item, index) => {
          const trend = getMetricTrend(index);
          const IconComponent = item.icon;
          const bgClasses = [
            "bg-[#ffe500] text-black", // Yellow
            "bg-[#ff5e8c] text-white", // Pink
            "bg-[#06b6d4] text-black", // Cyan
            "bg-[#a78bfa] text-white"  // Purple
          ];

          return (
            <div
              key={index}
              className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-5 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff] flex flex-col justify-between h-36 relative overflow-hidden transition-all duration-300 hover:translate-y-[-2px] hover:shadow-[7px_7px_0px_0px_#000000]"
            >
              <div className="flex items-start justify-between w-full">
                {/* Icon box round-square style */}
                <div className={cn("flex size-10 items-center justify-center rounded-xl border-2 border-black dark:border-white shadow-[2px_2px_0px_0px_#000000] dark:shadow-[2px_2px_0px_0px_#ffffff]", bgClasses[index])}>
                  <IconComponent className="w-5 h-5 shrink-0" />
                </div>
                {/* Dynamically calculated positive/negative trend values */}
                <span className={cn(
                  "font-mono font-black text-xs px-2 py-0.5 border border-black rounded-md shadow-[1px_1px_0px_rgba(0,0,0,1)]",
                  trend.bad ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                )}>
                  {trend.val}
                </span>
              </div>

              <div className="mt-4 leading-none">
                <span className="block text-2xl font-black uppercase text-black dark:text-white font-mono">
                  {/* Waterlogging calculation reflects active policy changes */}
                  {index === 0 ? `${dynamicRisk}%` : index === 3 && activeDistrict === "kolkata" && activePolicies["kol_dhapa"] ? "2.3x LEL" : item.value}
                </span>
                <span className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mt-1">
                  {item.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* NEW ROW 3: SKILL GRAPH & RECENT ACTIVITY (Mimicking reference exactly) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          {/* SKILL GRAPH COMPONENT (WEST BENGAL RESILIENCE & PREPAREDNESS METRICS) */}
          <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
            <div className="flex items-center justify-between border-b-2 border-dashed border-slate-350 dark:border-slate-700 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#06b6d4]" />
                  Climate Resilience & Preparedness Graph
                </h3>
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                  Dynamic indices showing operational capacities across local domains.
                </p>
              </div>
              <span className="neo-badge bg-[#06b6d4] text-black border-2 border-black text-[9px]">
                AUTO-CALCULATED
              </span>
            </div>

            {/* Horizontal progress graphs with thick black borders */}
            <div className="space-y-4">
              {skillMetrics.map((item, idx) => (
                <div key={idx} className="space-y-1.5 pb-2 border-b border-dashed border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                  <div className="flex justify-between items-center text-[11px] font-black uppercase">
                    <span className="text-slate-700 dark:text-slate-300">{item.name}</span>
                    <span className="font-mono text-black dark:text-white">{item.val}%</span>
                  </div>
                  <BrutalistProgressBar value={item.val} colorClass={item.color} />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="lg:col-span-1">
          {/* GORGEOUS RE-ENGINEERED ACTIVITY LOGS FEED (RECENT ACTIVITY) */}
          <div className="neo-card h-full bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
            <div className="flex items-center justify-between border-b-2 border-dashed border-slate-350 dark:border-slate-700 pb-3 mb-5">
              <h3 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2">
                <Radio className="w-4 h-4 text-[#ff5e8c] animate-pulse" />
                Recent Activity
              </h3>
              <Badge className="bg-emerald-500 text-white font-mono text-[9px] uppercase border border-black shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                LIVE
              </Badge>
            </div>

            {/* List items representation exactly inspired by the Recent Activity screenshot card */}
            <div className="space-y-4 max-h-[360px] overflow-y-auto pr-1 [scrollbar-width:thin]">
              {activeAlerts.map((log, idx) => {
                let badgeBg = "bg-[#ffe500]"; // Yellow
                if (log.type === "alert") badgeBg = "bg-[#ff5e8c] text-white"; // Pink
                if (log.type === "warn") badgeBg = "bg-[#f97316] text-white";  // Orange
                if (log.type === "nominal") badgeBg = "bg-[#10b981] text-white"; // Green
                if (log.type === "admin") badgeBg = "bg-[#06b6d4] text-black"; // Cyan

                return (
                  <div key={idx} className="flex items-start gap-3.5 pb-3.5 border-b border-dashed border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                    {/* Small round-square icon badge */}
                    <div className={cn("flex size-8 shrink-0 items-center justify-center rounded-xl border border-black shadow-[1.5px_1.5px_0px_rgba(0,0,0,1)]", badgeBg)}>
                      {log.type === "admin" ? <FileText className="w-4 h-4" /> : <Radio className="w-4 h-4" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[11px] font-black text-black dark:text-white uppercase leading-snug">
                        {log.text}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="flex items-center gap-1 text-[9px] font-bold text-slate-400 uppercase">
                          <Clock className="w-3 h-3" />
                          {log.time}
                        </span>
                        <span className="text-[9px] font-black text-[#ff5e8c] uppercase">
                          • {activeDistrict}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* CORE CONTROL GRID (ROW 4 - SPAN 3 DESKTOP) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* LEFT COLUMN: ACTIVE sandbox + DIRECTIVES CHECKLIST (SPAN-2) */}
        <div className="lg:col-span-2 space-y-8">

          {/* DISTRICT SELECTOR BAR (Styled beautifully) */}
          <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-4 shadow-[4px_4px_0px_0px_#000000] dark:shadow-[4px_4px_0px_0px_#ffffff] flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-[#ff5e8c]" />
              <span className="text-xs font-black uppercase tracking-wider text-black dark:text-white">
                Active Ward / District Cockpit:
              </span>
            </div>
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
              {Object.values(WEST_BENGAL_DISTRICTS).map((district) => (
                <button
                  key={district.id}
                  onClick={() => {
                    setActiveDistrict(district.id);
                    setActivePolicies({});
                  }}
                  className={cn(
                    "flex-1 md:flex-none text-center font-black uppercase text-[10px] py-2 px-4 border-2 border-black dark:border-white transition-all rounded-xl cursor-pointer hover:translate-y-[-1px]",
                    activeDistrict === district.id
                      ? "bg-[#ffe500] text-black shadow-[2px_2px_0px_0px_#000000]"
                      : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                  )}
                >
                  {district.name.split(" ")[0]}
                </button>
              ))}
            </div>
          </div>

          {/* URGENT POLICY DIRECTIVES CHECKLIST */}
          <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
            <div className="pb-4 mb-5 border-b-2 border-dashed border-slate-350 dark:border-slate-700">
              <h3 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2">
                <Shield className="w-5 h-5 text-[#ffe500]" />
                Urgent Administrative Directives
              </h3>
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                Toggle active local policies to run calculations on risk control outcomes.
              </p>
            </div>

            <div className="space-y-4">
              {currentDistrict.policies.map((policy) => {
                const isActive = !!activePolicies[policy.id];
                return (
                  <div
                    key={policy.id}
                    onClick={() => togglePolicy(policy.id)}
                    className={cn(
                      "border-2 border-black dark:border-white p-4 rounded-2xl cursor-pointer transition-all flex items-start gap-4 hover:translate-y-[-1px]",
                      isActive
                        ? "bg-muted dark:bg-slate-800 border-l-[8px] border-l-[#ffe500] shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff]"
                        : "bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
                    )}
                  >
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={() => { }}
                      className="mt-1.5 size-5 accent-[#ffe500] border-2 border-black rounded-lg cursor-pointer shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                        <span className="font-extrabold uppercase text-xs tracking-tight text-black dark:text-white truncate">
                          {policy.label}
                        </span>
                        <span className={cn(
                          "text-[9px] font-black uppercase px-2 py-0.5 border border-black rounded-md self-start sm:self-center shrink-0 shadow-[1px_1px_0px_rgba(0,0,0,1)]",
                          isActive ? "bg-[#ffe500] text-black" : "bg-slate-100 text-slate-700"
                        )}>
                          {isActive ? "ACTIVE ORDER ⚡" : "DRAFT STATE 📋"}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 font-semibold mt-1">
                        {policy.description}
                      </p>
                      <div className="mt-2 text-[10px] font-black text-[#ff5e8c] uppercase tracking-wider flex items-center gap-1">
                        <TrendingDown className="w-3.5 h-3.5" />
                        PROJECTED IMPACT: {policy.impact}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* DCRF SLIDERS SANDBOX CONTAINER */}
          <div className="neo-card py-12 bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b-2 border-dashed border-slate-350 dark:border-slate-700 pb-4 mb-6">
              <div>
                <h3 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2">
                  <Layers className="w-5 h-5 text-[#a78bfa]" />
                  District Resilience Capital Fund (DRCF)
                </h3>
                <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                  Tune sliders (allocated in ₹ Crores). Cap resources to ₹ 500 Cr limits.
                </p>
              </div>
              <span className={cn(
                "neo-badge border-2 border-black text-[10px] font-black px-2 py-1 leading-none self-start sm:self-center",
                isOverBudget
                  ? "bg-red-500 text-white"
                  : isBudgetPerfect
                    ? "bg-[#10b981] text-white animate-bounce"
                    : "bg-[#ffe500] text-black"
              )}>
                {isOverBudget
                  ? `LIMIT OVER: ₹${totalAllocated}/500 Cr`
                  : isBudgetPerfect
                    ? "BALANCED BUDGET ⚡"
                    : `LEFT: ₹${500 - totalAllocated}/500 Cr`}
              </span>
            </div>

            <div className="space-y-6">
              {/* Slider 1 */}
              <div className="space-y-2 pb-4 border-b border-dashed border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-700 dark:text-slate-300">
                    🚨 Warning Alarms & IoT Network Deployments
                  </span>
                  <span className="font-mono font-black text-xs text-[#ff5e8c]">
                    ₹{budgetEmergency} Cr
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="250"
                  step="5"
                  value={budgetEmergency}
                  onChange={(e) => setBudgetEmergency(Number(e.target.value))}
                  className="w-full accent-black dark:accent-[#ffe500] cursor-pointer"
                />
              </div>

              {/* Slider 2 */}
              <div className="space-y-2 pb-4 border-b border-dashed border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-700 dark:text-slate-300">
                    🌳 Afforestation & Mangrove Shield Restorations
                  </span>
                  <span className="font-mono font-black text-xs text-[#ff5e8c]">
                    ₹{budgetGreen} Cr
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="250"
                  step="5"
                  value={budgetGreen}
                  onChange={(e) => setBudgetGreen(Number(e.target.value))}
                  className="w-full accent-black dark:accent-[#ffe500] cursor-pointer"
                />
              </div>

              {/* Slider 3 */}
              <div className="space-y-2 pb-4 border-b border-dashed border-slate-100 dark:border-slate-800">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-700 dark:text-slate-300">
                    💧 Heavy Evacuation Drainage & Municipal Pump Networks
                  </span>
                  <span className="font-mono font-black text-xs text-[#ff5e8c]">
                    ₹{budgetWater} Cr
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="250"
                  step="5"
                  value={budgetWater}
                  onChange={(e) => setBudgetWater(Number(e.target.value))}
                  className="w-full accent-black dark:accent-[#ffe500] cursor-pointer"
                />
              </div>

              {/* Slider 4 */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-black uppercase text-slate-700 dark:text-slate-300">
                    📜 Saline Crop Subsidies & Community Direct Support
                  </span>
                  <span className="font-mono font-black text-xs text-[#ff5e8c]">
                    ₹{budgetPolicy} Cr
                  </span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="250"
                  step="5"
                  value={budgetPolicy}
                  onChange={(e) => setBudgetPolicy(Number(e.target.value))}
                  className="w-full accent-black dark:accent-[#ffe500] cursor-pointer"
                />
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: OUTCOME METRICS + TELEMETRY LOGS (SPAN-1) */}
        <div className="lg:col-span-1 space-y-8">

          {/* CALCULATED OUTCOMES PROJECTIONS CARD */}
          <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff] space-y-6">
            <h3 className="text-sm font-black uppercase tracking-widest text-slate-500 pb-3 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#ff5e8c]" />
              Calculated Projections
            </h3>

            {/* Outcomes stats */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase text-slate-600 dark:text-slate-400">
                  Resilience Index
                </span>
                <span className="font-mono font-black text-base text-black dark:text-white bg-[#ffe500] px-2 py-0.5 border border-black shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                  {dynamicResilience}%
                </span>
              </div>
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-100 dark:border-slate-800">
                <span className="text-[11px] font-extrabold uppercase text-slate-600 dark:text-slate-400">
                  CO₂ Mitigated Project
                </span>
                <span className="font-mono font-black text-xs text-black dark:text-white bg-[#10b981] px-2 py-0.5 border border-black shadow-[1px_1px_0px_rgba(0,0,0,1)]">
                  {dynamicOffset} T/yr
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-extrabold uppercase text-slate-600 dark:text-slate-400">
                  Hazard Threat index
                </span>
                <span className="font-mono font-black text-base text-red-600 dark:text-red-400">
                  {dynamicRisk}/100
                </span>
              </div>
            </div>

            <div className="border-t-2 border-dashed border-slate-200 dark:border-slate-700 pt-4 text-[10px] font-extrabold uppercase text-slate-400 leading-normal flex items-start gap-1">
              <span>ℹ️</span>
              <span>Outcome indexes reflect real-time directive toggling and resource sandbox allocation shifts.</span>
            </div>
          </div>

          {/* RESOURCE DISTRIBUTION SANDBOX PIE CHART */}
          <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
            <h3 className="text-sm font-black uppercase text-black dark:text-white pb-3 mb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center gap-2">
              <DollarSign className="w-4 h-4 text-[#10b981]" />
              Fund Distribution
            </h3>

            <div className="flex justify-center w-full pb-2">
              <ResponsiveContainer width="100%" height={160}>
                <PieChart>
                  <Pie
                    data={[
                      { name: "Emergency", value: budgetEmergency, color: "#ff5e8c" },
                      { name: "Green Infra", value: budgetGreen, color: "#10b981" },
                      { name: "Drainage", value: budgetWater, color: "#06b6d4" },
                      { name: "Policy/Incent", value: budgetPolicy, color: "#ffe500" }
                    ]}
                    cx="50%"
                    cy="50%"
                    innerRadius={35}
                    outerRadius={55}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {[
                      { name: "Emergency", value: budgetEmergency, color: "#ff5e8c" },
                      { name: "Green Infra", value: budgetGreen, color: "#10b981" },
                      { name: "Drainage", value: budgetWater, color: "#06b6d4" },
                      { name: "Policy/Incent", value: budgetPolicy, color: "#ffe500" }
                    ].map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} stroke="#000" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#ffe2e6",
                      border: "2px solid #000",
                      borderRadius: "8px",
                      fontWeight: "bold",
                      fontSize: "10px",
                      color: "#000"
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2 mt-2">
              <div className="flex justify-between items-center text-[10px] font-black uppercase border border-black p-1.5 rounded-lg bg-[#ff5e8c] text-white">
                <span>Emergency:</span>
                <span>₹{budgetEmergency} Cr ({Math.round((budgetEmergency / (totalAllocated || 1)) * 100)}%)</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase border border-black p-1.5 rounded-lg bg-[#10b981] text-black">
                <span>Green Infra:</span>
                <span>₹{budgetGreen} Cr ({Math.round((budgetGreen / (totalAllocated || 1)) * 100)}%)</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase border border-black p-1.5 rounded-lg bg-[#06b6d4] text-black">
                <span>Drainage:</span>
                <span>₹{budgetWater} Cr ({Math.round((budgetWater / (totalAllocated || 1)) * 100)}%)</span>
              </div>
              <div className="flex justify-between items-center text-[10px] font-black uppercase border border-black p-1.5 rounded-lg bg-[#ffe500] text-black">
                <span>Policy Support:</span>
                <span>₹{budgetPolicy} Cr ({Math.round((budgetPolicy / (totalAllocated || 1)) * 100)}%)</span>
              </div>
            </div>
          </div>

          {/* RECENT NEWS CARD */}
          <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
            <h3 className="text-sm font-black uppercase text-black dark:text-white pb-3 mb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#a78bfa]" />
              Recent News
            </h3>
            <div className="space-y-3 max-h-[217px] overflow-y-auto pr-1 [scrollbar-width:thin]">
              {[
                { title: "IMD Issues Orange Alert for Heavy Rain in South Bengal Districts", time: "2h ago", tag: "WEATHER", tagColor: "bg-[#06b6d4]" },
                { title: "West Bengal Govt Approves ₹180 Cr for Sundarbans Embankment Reinforcement", time: "5h ago", tag: "POLICY", tagColor: "bg-[#10b981]" },
                { title: "Kolkata AQI Crosses 150 Mark — DM Orders Construction Dust Control", time: "8h ago", tag: "AIR QUALITY", tagColor: "bg-[#f97316]" },
                { title: "Purulia Reports 22 Consecutive Heatwave Days; Emergency Shelters Activated", time: "12h ago", tag: "HEAT", tagColor: "bg-[#ff5e8c]" },
                { title: "Darjeeling Tea Board Warns of Microclimate Shift Threatening Harvest", time: "1d ago", tag: "AGRICULTURE", tagColor: "bg-[#ffe500] text-black" },
                { title: "NDRF Deploys 4 Teams to Gosaba After Cyclone Early Warning Signal", time: "1d ago", tag: "CYCLONE", tagColor: "bg-[#a78bfa]" },
              ].map((news, idx) => (
                <div key={idx} className="pb-3 border-b border-dashed border-slate-100 dark:border-slate-800 last:border-0 last:pb-0">
                  <div className="flex items-start gap-2">
                    <p className="text-[11px] font-black text-black dark:text-white uppercase leading-snug">
                      {news.title}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 mt-1 ml-[52px]">
                    <Clock className="w-3 h-3 text-slate-400" />
                    <span className="text-[9px] font-bold text-slate-400 uppercase">{news.time}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* CHARTS ROW — EMISSIONS + RISK COMPOSITION */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* RECHARTS COMPILATION OUTCOME DYNAMIC LINE CHART */}
        <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
          <div className="pb-4 mb-6 border-b-2 border-dashed border-slate-350 dark:border-slate-700 flex items-center justify-between">
            <div>
              <h3 className="text-lg font-black uppercase text-black dark:text-white">
                Greenhouse Gas Emissions & Administrative Target
              </h3>
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                Monthly emissions (Metric Tons) vs sustainability limits. Policies reduce emissions.
              </p>
            </div>
            <Award className="w-5 h-5 text-[#ffe500]" />
          </div>

          <div className="w-full">
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={activeEmissions} margin={{ top: 15, right: 15, left: -25, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} />
                <YAxis stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#fff0f3",
                    border: "2px solid #000",
                    borderRadius: "8px",
                    fontWeight: "bold",
                    color: "#000"
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 10, fontWeight: "bold", textTransform: "uppercase" }} />
                <Line
                  type="monotone"
                  dataKey="emissions"
                  stroke="#ff5e8c"
                  strokeWidth={3}
                  name="Projected Emissions"
                  dot={{ r: 4, strokeWidth: 2, fill: "#ff5e8c", stroke: "#000" }}
                />
                <Line
                  type="monotone"
                  dataKey="target"
                  stroke="#10b981"
                  strokeWidth={3}
                  strokeDasharray="5 5"
                  name="Target Baseline"
                  dot={{ r: 3, strokeWidth: 1, fill: "#10b981", stroke: "#000" }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* RISK COMPOSITION PIE CHART */}
        <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
          <div className="pb-4 mb-5 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2">
                <Shield className="w-4 h-4 text-[#a78bfa]" />
                District Risk Composition
              </h3>
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                Threat category breakdown for {currentDistrict.name}
              </p>
            </div>
            <span className="neo-badge bg-[#a78bfa] text-white border-2 border-black text-[9px]">RISK</span>
          </div>
          <div className="flex justify-center">
            <ResponsiveContainer width="100%" height={220}>
              <PieChart>
                <Pie
                  data={currentDistrict.riskComposition}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                  nameKey="category"
                >
                  {currentDistrict.riskComposition.map((entry, index) => (
                    <Cell key={`risk-${index}`} fill={entry.color} stroke="#000" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: "#fdfbf7", border: "2px solid #000", borderRadius: "8px", fontWeight: "bold", fontSize: "10px", color: "#000" }} />
                <Legend wrapperStyle={{ fontSize: 10, fontWeight: "bold", textTransform: "uppercase" }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* NEW GRAPHS ROW — AQI TREND + RAINFALL VS FLOOD RISK */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* AQI MONTHLY TREND AREA CHART */}
        <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
          <div className="pb-4 mb-5 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2">
                <Wind className="w-4 h-4 text-[#f97316]" />
                Air Quality Index — 6-Month Trend
              </h3>
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                AQI readings by month for {currentDistrict.name}
              </p>
            </div>
            <span className="neo-badge bg-[#f97316] text-white border-2 border-black text-[9px]">AQI</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={(() => {
              const base = currentDistrict.aqi;
              return [
                { month: "Jan", aqi: Math.round(base * 0.85) },
                { month: "Feb", aqi: Math.round(base * 0.9) },
                { month: "Mar", aqi: Math.round(base * 1.05) },
                { month: "Apr", aqi: Math.round(base * 1.15) },
                { month: "May", aqi: Math.round(base * 1.1) },
                { month: "Jun", aqi: Math.round(base * 0.95) },
              ];
            })()} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} />
              <YAxis stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} />
              <Tooltip contentStyle={{ backgroundColor: "#fdfbf7", border: "2px solid #000", borderRadius: "8px", fontWeight: "bold", color: "#000" }} />
              <Area type="monotone" dataKey="aqi" stroke="#f97316" fill="#fed7aa" strokeWidth={3} name="AQI" dot={{ r: 3, strokeWidth: 2, fill: "#f97316", stroke: "#000" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* RAINFALL VS FLOOD RISK BAR CHART */}
        <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
          <div className="pb-4 mb-5 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2">
                <Droplets className="w-4 h-4 text-[#06b6d4]" />
                Rainfall vs Flood Risk Index
              </h3>
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                Monthly precipitation (mm) and corresponding flood risk %
              </p>
            </div>
            <span className="neo-badge bg-[#06b6d4] text-black border-2 border-black text-[9px]">HYDRO</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={(() => {
              const flood = currentDistrict.floodRisk;
              return [
                { month: "Jan", rainfall: Math.round(flood * 0.6), risk: Math.round(flood * 0.3) },
                { month: "Feb", rainfall: Math.round(flood * 0.8), risk: Math.round(flood * 0.4) },
                { month: "Mar", rainfall: Math.round(flood * 1.2), risk: Math.round(flood * 0.65) },
                { month: "Apr", rainfall: Math.round(flood * 1.8), risk: Math.round(flood * 0.8) },
                { month: "May", rainfall: Math.round(flood * 2.2), risk: Math.round(flood * 0.95) },
                { month: "Jun", rainfall: Math.round(flood * 2.5), risk: Math.min(100, Math.round(flood * 1.05)) },
              ];
            })()} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} />
              <YAxis stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} />
              <Tooltip contentStyle={{ backgroundColor: "#fdfbf7", border: "2px solid #000", borderRadius: "8px", fontWeight: "bold", color: "#000" }} />
              <Legend wrapperStyle={{ fontSize: 10, fontWeight: "bold", textTransform: "uppercase" }} />
              <Bar dataKey="rainfall" fill="#06b6d4" name="Rainfall (mm)" stroke="#000" strokeWidth={1} radius={[4, 4, 0, 0]} />
              <Bar dataKey="risk" fill="#ff5e8c" name="Flood Risk %" stroke="#000" strokeWidth={1} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* TEMPERATURE & GREEN COVER COMPARISON */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* DISTRICT TEMPERATURE COMPARISON BAR CHART */}
        <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
          <div className="pb-4 mb-5 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2">
                <Thermometer className="w-4 h-4 text-[#ff5e8c]" />
                District Temperature Comparison
              </h3>
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                Peak summer temperatures across West Bengal districts (°C)
              </p>
            </div>
            <span className="neo-badge bg-[#ff5e8c] text-white border-2 border-black text-[9px]">THERMAL</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={[
              { district: "Kolkata", temp: 44.5, avg: 38 },
              { district: "Darjeeling", temp: 28.2, avg: 22 },
              { district: "Purulia", temp: 47.1, avg: 42 },
              { district: "Sundarbans", temp: 36.8, avg: 33 },
            ]} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="district" stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} />
              <YAxis stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} unit="°C" />
              <Tooltip contentStyle={{ backgroundColor: "#fdfbf7", border: "2px solid #000", borderRadius: "8px", fontWeight: "bold", color: "#000" }} />
              <Legend wrapperStyle={{ fontSize: 10, fontWeight: "bold", textTransform: "uppercase" }} />
              <Bar dataKey="temp" fill="#ff5e8c" name="Peak Temp °C" stroke="#000" strokeWidth={1} radius={[4, 4, 0, 0]} />
              <Bar dataKey="avg" fill="#ffe500" name="Avg Temp °C" stroke="#000" strokeWidth={1} radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* GREEN COVER AREA CHART */}
        <div className="neo-card bg-white dark:bg-slate-900 border-3 border-black dark:border-white p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff]">
          <div className="pb-4 mb-5 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
            <div>
              <h3 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2">
                <Trees className="w-4 h-4 text-[#10b981]" />
                Green Cover Density Trend
              </h3>
              <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500 mt-1">
                Vegetation index over 6 months for {currentDistrict.name}
              </p>
            </div>
            <span className="neo-badge bg-[#10b981] text-white border-2 border-black text-[9px]">NDVI</span>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={(() => {
              const gc = currentDistrict.greenCover;
              const policyBoost = activePolicies[currentDistrict.policies[0]?.id] ? 2.5 : 0;
              return [
                { month: "Jan", ndvi: +(gc * 0.95).toFixed(1) },
                { month: "Feb", ndvi: +(gc * 0.93).toFixed(1) },
                { month: "Mar", ndvi: +(gc * 0.9).toFixed(1) },
                { month: "Apr", ndvi: +(gc * 0.88).toFixed(1) },
                { month: "May", ndvi: +(gc * 0.92 + policyBoost).toFixed(1) },
                { month: "Jun", ndvi: +(gc * 0.96 + policyBoost * 1.5).toFixed(1) },
              ];
            })()} margin={{ top: 10, right: 10, left: -25, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="month" stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} />
              <YAxis stroke="#000" tick={{ fontSize: 10, fontWeight: "bold" }} unit="%" />
              <Tooltip contentStyle={{ backgroundColor: "#fdfbf7", border: "2px solid #000", borderRadius: "8px", fontWeight: "bold", color: "#000" }} />
              <Area type="monotone" dataKey="ndvi" stroke="#10b981" fill="#d1fae5" strokeWidth={3} name="Green Cover %" dot={{ r: 3, strokeWidth: 2, fill: "#10b981", stroke: "#000" }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
