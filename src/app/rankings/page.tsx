"use client";

import { useEffect, useState } from "react";
import { 
  Award, 
  Search, 
  MapPin, 
  Trophy, 
  User, 
  Sparkles, 
  ArrowUp,
  Filter,
  Medal,
  TrendingUp,
  ShieldCheck
} from "lucide-react";
import { cn } from "@/lib/utils";

interface LeaderboardUser {
  rank: number | string;
  name: string;
  points: number;
  district: string;
  badge: string;
  isCurrentUser?: boolean;
}

export default function RankingsPage() {
  const [mounted, setMounted] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [userPoints, setUserPoints] = useState(340);
  const [userEmail, setUserEmail] = useState("citizen@test.com");

  useEffect(() => {
    setMounted(true);
    // Load points & user email from localStorage
    const storedPoints = window.localStorage.getItem("ecogrid_points");
    if (storedPoints) {
      setUserPoints(parseInt(storedPoints));
    }
    const auth = window.localStorage.getItem("ecogrid_auth");
    if (auth) {
      try {
        const parsed = JSON.parse(auth);
        if (parsed?.email) {
          setUserEmail(parsed.email);
        }
      } catch {}
    }
  }, []);

  // Districts options
  const districts = ["Kolkata", "Darjeeling", "Purulia", "Sundarbans", "Howrah", "N24 Pgs"];

  // Pre-defined top ranking citizens
  const baselineLeaderboard: LeaderboardUser[] = [
    { rank: 1, name: "Dr. Sagnik Sen", points: 840, district: "Kolkata", badge: "Carbon Overlord" },
    { rank: 2, name: "Priya Banerjee", points: 760, district: "Darjeeling", badge: "Forest Guardian" },
    { rank: 3, name: "Amitava Roy", points: 690, district: "Purulia", badge: "Water Conservator" },
    { rank: 4, name: "Sudip Mondal", points: 510, district: "Sundarbans", badge: "Mangrove Shield" },
    { rank: 5, name: "Ananya Das", points: 430, district: "Howrah", badge: "Waste Shredder" },
    { rank: 6, name: "Rajesh K.", points: 280, district: "N24 Pgs", badge: "Eco Novice" },
    { rank: 7, name: "Subhasree Bose", points: 190, district: "Kolkata", badge: "Transit Ally" },
  ];

  // Insert the current user dynamically based on their points
  const getLeaderboard = (): LeaderboardUser[] => {
    const list = [...baselineLeaderboard];
    
    // Check if current user is already represented or if we need to add/update them
    const userIndex = list.findIndex(u => u.name === userEmail);
    const currentUserObj: LeaderboardUser = {
      rank: 0, // Resolve later
      name: `${userEmail} (You)`,
      points: userPoints,
      district: "Kolkata", // default
      badge: userPoints >= 500 ? "Guardian" : userPoints >= 350 ? "Custodian" : "Protector",
      isCurrentUser: true
    };

    if (userIndex >= 0) {
      list[userIndex] = currentUserObj;
    } else {
      list.push(currentUserObj);
    }

    // Sort descending by points
    list.sort((a, b) => b.points - a.points);

    // Re-assign ranks
    return list.map((user, idx) => ({
      ...user,
      rank: idx + 1
    }));
  };

  const fullLeaderboard = getLeaderboard();

  // Filter leaderboard
  const filteredLeaderboard = fullLeaderboard.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          u.badge.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDistrict = selectedDistrict === "all" || u.district === selectedDistrict;
    return matchesSearch && matchesDistrict;
  });

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest text-xs">
        Syncing Leaderboard Nodes...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-5xl mx-auto selection:bg-[#ff5e8c] selection:text-white pb-24">
      
      {/* HEADER BANNER */}
      <div className="neo-card bg-[#e9d5ff] border-4 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000000] relative overflow-hidden transform rotate-[0.5deg]">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff5e8c] rounded-full border-4 border-black -z-10 translate-x-10 -translate-y-10" />
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1 bg-[#ffe500] text-black border-2 border-black px-2.5 py-0.5 font-black text-[10px] uppercase shadow-[1.5px_1.5px_0px_0px_#000000]">
            <Trophy className="w-3.5 h-3.5" /> State Environmental Standings
          </div>
          <h1 className="text-3xl font-black uppercase text-black tracking-tight leading-none mt-1">
            Eco-Citizen Rankings
          </h1>
          <p className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            West Bengal Municipal Registry • Live Telemetry
          </p>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-700 max-w-lg pt-2 leading-relaxed">
            Standings are computed in real-time based on public transit metro validation logs, neighborhood hazard filings, carbon calculator score upgrades, and community proposal consensus voting.
          </p>
        </div>
      </div>

      {/* TOP 3 PODIUM MATRIX */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* SECOND PLACE */}
        <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff] rounded-2xl flex flex-col items-center justify-between text-center relative order-2 md:order-1 transform md:-rotate-1">
          <div className="absolute top-4 left-4 size-8 border-2 border-black bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center font-black text-black dark:text-white">2</div>
          <div className="size-16 rounded-full bg-[#ff5e8c] border-3 border-black flex items-center justify-center text-xl font-black text-black shadow-[3px_3px_0px_0px_#000000] my-4">
            PB
          </div>
          <div className="space-y-1">
            <h3 className="font-black uppercase text-sm text-black dark:text-white">Priya Banerjee</h3>
            <span className="text-[9px] font-black uppercase bg-pink-100 text-pink-800 border border-pink-300 px-2 py-0.5 rounded-full">Forest Guardian</span>
            <div className="flex items-center gap-1 justify-center text-[10px] font-bold text-slate-400 mt-1 uppercase">
              <MapPin className="w-3 h-3 text-[#ff5e8c]" /> Darjeeling
            </div>
          </div>
          <div className="mt-4 border-2 border-black bg-slate-50 dark:bg-slate-800 px-4 py-1.5 font-black text-black dark:text-white text-base rounded-xl w-full shadow-[2px_2px_0px_0px_#000000] dark:shadow-[2px_2px_0px_0px_#ffffff]">
            760 pts
          </div>
        </div>

        {/* FIRST PLACE */}
        <div className="neo-card bg-[#fdfbf7] dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl flex flex-col items-center justify-between text-center relative order-1 md:order-2 scale-105 border-double border-yellow-500">
          <div className="absolute -top-4 bg-[#ffe500] text-black border-3 border-black font-black text-xs px-3 py-1 uppercase shadow-[3px_3px_0px_0px_#000000] rounded-xl flex items-center gap-1">
            <Medal className="w-3.5 h-3.5 fill-[#ffe500]" /> Leader
          </div>
          <div className="size-20 rounded-full bg-[#ffe500] border-4 border-black flex items-center justify-center text-2xl font-black text-black shadow-[4px_4px_0px_0px_#000000] my-4 relative">
            SS
            <Sparkles className="w-5 h-5 absolute -top-1 -right-1 text-yellow-500 animate-spin" style={{ animationDuration: '6s' }} />
          </div>
          <div className="space-y-1">
            <h3 className="font-black uppercase text-base text-black dark:text-white">Dr. Sagnik Sen</h3>
            <span className="text-[9px] font-black uppercase bg-amber-100 text-amber-800 border border-amber-300 px-2.5 py-0.5 rounded-full">Carbon Overlord</span>
            <div className="flex items-center gap-1 justify-center text-[10px] font-bold text-slate-400 mt-1 uppercase">
              <MapPin className="w-3 h-3 text-[#ffe500]" /> Kolkata
            </div>
          </div>
          <div className="mt-4 border-2 border-black bg-[#ffe500] px-4 py-2 font-black text-black text-lg rounded-xl w-full shadow-[3px_3px_0px_0px_#000000]">
            840 pts
          </div>
        </div>

        {/* THIRD PLACE */}
        <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff] rounded-2xl flex flex-col items-center justify-between text-center relative order-3 transform md:rotate-1">
          <div className="absolute top-4 left-4 size-8 border-2 border-black bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center font-black text-black dark:text-white">3</div>
          <div className="size-16 rounded-full bg-[#06b6d4] border-3 border-black flex items-center justify-center text-xl font-black text-black shadow-[3px_3px_0px_0px_#000000] my-4">
            AR
          </div>
          <div className="space-y-1">
            <h3 className="font-black uppercase text-sm text-black dark:text-white">Amitava Roy</h3>
            <span className="text-[9px] font-black uppercase bg-cyan-100 text-cyan-800 border border-cyan-300 px-2 py-0.5 rounded-full">Water Conservator</span>
            <div className="flex items-center gap-1 justify-center text-[10px] font-bold text-slate-400 mt-1 uppercase">
              <MapPin className="w-3 h-3 text-[#06b6d4]" /> Purulia
            </div>
          </div>
          <div className="mt-4 border-2 border-black bg-slate-50 dark:bg-slate-800 px-4 py-1.5 font-black text-black dark:text-white text-base rounded-xl w-full shadow-[2px_2px_0px_0px_#000000] dark:shadow-[2px_2px_0px_0px_#ffffff]">
            690 pts
          </div>
        </div>
      </div>

      {/* FILTER & MATRIX SEARCH PANEL */}
      <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-5 shadow-[5px_5px_0px_0px_#000000] dark:shadow-[5px_5px_0px_0px_#ffffff] rounded-2xl flex flex-col md:flex-row items-center gap-4 justify-between">
        
        {/* Search input */}
        <div className="relative w-full md:max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 transform -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search citizens, active badges, or district nodes..."
            className="w-full bg-[#fdfbf7] dark:bg-slate-855 border-2 border-black pl-10 pr-4 py-2 font-bold text-xs uppercase outline-none focus:shadow-[3px_3px_0px_0px_#ff5e8c]"
          />
        </div>

        {/* District selection Pills */}
        <div className="flex items-center gap-2 overflow-x-auto w-full md:w-auto [scrollbar-width:none] pb-1 md:pb-0">
          <Filter className="w-3.5 h-3.5 text-slate-400 shrink-0" />
          <button
            onClick={() => setSelectedDistrict("all")}
            className={cn(
              "px-3 py-1.5 text-[10px] font-black uppercase border-2 border-black rounded-lg transition-all whitespace-nowrap",
              selectedDistrict === "all"
                ? "bg-[#ff5e8c] text-white shadow-[2px_2px_0px_0px_#000000]"
                : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
            )}
          >
            All Nodes
          </button>
          {districts.map((d) => (
            <button
              key={d}
              onClick={() => setSelectedDistrict(d)}
              className={cn(
                "px-3 py-1.5 text-[10px] font-black uppercase border-2 border-black rounded-lg transition-all whitespace-nowrap",
                selectedDistrict === d
                  ? "bg-[#ff5e8c] text-white shadow-[2px_2px_0px_0px_#000000]"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-100"
              )}
            >
              {d}
            </button>
          ))}
        </div>
      </div>

      {/* DETAILED LEADERBOARD LIST */}
      <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
        <h2 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2 pb-4 mb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700">
          <TrendingUp className="w-4 h-4 text-[#ff5e8c]" />
          Detailed Registry Leaderboard
        </h2>

        <div className="space-y-3">
          {filteredLeaderboard.length === 0 ? (
            <div className="text-center py-8 font-black uppercase text-xs text-slate-400">
              No matching eco-citizens discovered.
            </div>
          ) : (
            filteredLeaderboard.map((user) => (
              <div 
                key={user.name}
                className={cn(
                  "border-3 border-black p-4 rounded-xl shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] transition-all flex items-center justify-between gap-4",
                  user.isCurrentUser 
                    ? "bg-[#eff6ff] dark:bg-blue-950/40 border-blue-600 dark:border-blue-500 scale-[1.01] shadow-[4px_4px_0px_0px_#2563eb]" 
                    : "bg-white dark:bg-slate-900"
                )}
              >
                {/* User Details Left */}
                <div className="flex items-center gap-4">
                  {/* Rank Badge */}
                  <div className={cn(
                    "size-8 rounded-full border-2 border-black flex items-center justify-center font-black text-xs shadow-[1.5px_1.5px_0px_0px_#000000]",
                    user.rank === 1 && "bg-[#ffe500] text-black",
                    user.rank === 2 && "bg-[#ff5e8c] text-white",
                    user.rank === 3 && "bg-[#06b6d4] text-black",
                    typeof user.rank === "number" && user.rank > 3 && "bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200",
                  )}>
                    {user.rank}
                  </div>

                  <div className="leading-tight space-y-1">
                    <div className="flex items-center gap-1.5">
                      <span className={cn(
                        "text-xs font-black uppercase",
                        user.isCurrentUser ? "text-blue-700 dark:text-blue-400 font-extrabold" : "text-black dark:text-white"
                      )}>
                        {user.name}
                      </span>
                      {user.isCurrentUser && (
                        <span className="neo-badge bg-blue-600 text-white border border-black text-[7px] px-1 py-0 shadow-none font-bold">
                          YOU
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-bold text-slate-400 uppercase flex items-center gap-0.5">
                        <MapPin className="w-2.5 h-2.5 text-slate-400" /> {user.district}
                      </span>
                      <span className="text-[8px] font-bold text-slate-400 uppercase flex items-center gap-0.5">
                        <ShieldCheck className="w-2.5 h-2.5 text-slate-400" /> {user.badge}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Score Right */}
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-sm font-black text-black dark:text-white block">{user.points} pts</span>
                    <span className="text-[8px] font-bold text-slate-400 uppercase">Total Score</span>
                  </div>
                  {user.isCurrentUser && (
                    <div className="size-7 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center animate-bounce">
                      <ArrowUp className="w-3.5 h-3.5 text-blue-600 stroke-[3px]" />
                    </div>
                  )}
                </div>

              </div>
            ))
          )}
        </div>
      </div>

    </div>
  );
}
