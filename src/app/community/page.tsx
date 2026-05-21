"use client";

import { useEffect, useState } from "react";
import { 
  Users, 
  MessageSquare, 
  Vote, 
  PenTool, 
  Sparkles, 
  Plus, 
  Check, 
  Clock, 
  ThumbsUp, 
  Bookmark,
  Share2,
  Send,
  User,
  Info
} from "lucide-react";
import { cn } from "@/lib/utils";

interface Proposal {
  id: string;
  title: string;
  description: string;
  votesYes: number;
  votesNo: number;
  district: string;
  status: "ACTIVE" | "PASSED" | "REJECTED";
}

interface Pledge {
  id: string;
  title: string;
  description: string;
  points: number;
  tokens: number;
}

interface ForumThread {
  id: string;
  author: string;
  badge: string;
  content: string;
  timestamp: string;
  likes: number;
  replies: number;
}

export default function CommunityPage() {
  const [mounted, setMounted] = useState(false);
  const [points, setPoints] = useState(340);
  const [tokens, setTokens] = useState(180);
  const [votedProposals, setVotedProposals] = useState<Record<string, "YES" | "NO">>({});
  const [signedPledges, setSignedPledges] = useState<string[]>([]);
  const [forumThreads, setForumThreads] = useState<ForumThread[]>([]);
  
  // Input states
  const [newPostText, setNewPostText] = useState("");
  const [userEmail, setUserEmail] = useState("citizen@test.com");

  // Mock proposals
  const [proposals, setProposals] = useState<Proposal[]>([
    { id: "prop-1", title: "Mandate East Kolkata Wetlands Protection Buffer Zone", description: "Enact a strict 1.5km construction ban perimeter surrounding designated urban wetland buffers.", votesYes: 412, votesNo: 68, district: "Kolkata", status: "ACTIVE" },
    { id: "prop-2", title: "Purulia Drought Rainwater Grant Amplification", description: "Allocate ₹12 Cr in municipal credits to build 200 localized micro check-dams in dryland blocks.", votesYes: 284, votesNo: 12, district: "Purulia", status: "ACTIVE" },
    { id: "prop-3", title: "GTA Slope Soil Shear Reinforcement Directive", description: "Compulsory geogrid and slope grass cover installation for all new high-rise hotel developers.", votesYes: 198, votesNo: 44, district: "Darjeeling", status: "ACTIVE" }
  ]);

  // Carbon pledges
  const ecoPledges: Pledge[] = [
    { id: "pld-1", title: "Zero Single-Use Plastic Pledge", description: "Commit to eliminating single-use bags, water bottles, and plastic packaging for 30 consecutive days.", points: 30, tokens: 20 },
    { id: "pld-2", title: "Solar Rooftop Consensus Pledge", description: "Pledge to lobby your local cooperative building to install solar arrays or solar water heaters.", points: 50, tokens: 30 },
    { id: "pld-3", title: "Weekly Meat-Free Carbon Offset", description: "Pledge to adopt a fully plant-based dietary pattern for at least 2 days every week to reduce transit emissions.", points: 25, tokens: 15 }
  ];

  useEffect(() => {
    setMounted(true);
    // Load local stats
    const storedPoints = window.localStorage.getItem("ecogrid_points");
    const storedTokens = window.localStorage.getItem("ecogrid_tokens");
    const storedVotes = window.localStorage.getItem("ecogrid_voted_proposals");
    const storedPledges = window.localStorage.getItem("ecogrid_signed_pledges");
    const storedThreads = window.localStorage.getItem("ecogrid_forum_threads");
    const auth = window.localStorage.getItem("ecogrid_auth");

    if (storedPoints !== null) setPoints(parseInt(storedPoints));
    if (storedTokens !== null) setTokens(parseInt(storedTokens));
    if (auth) {
      try {
        const parsed = JSON.parse(auth);
        if (parsed?.email) setUserEmail(parsed.email);
      } catch {}
    }

    if (storedVotes !== null) {
      try {
        setVotedProposals(JSON.parse(storedVotes));
      } catch {
        setVotedProposals({});
      }
    }

    if (storedPledges !== null) {
      try {
        setSignedPledges(JSON.parse(storedPledges));
      } catch {
        setSignedPledges([]);
      }
    }

    if (storedThreads !== null) {
      try {
        setForumThreads(JSON.parse(storedThreads));
      } catch {
        setForumThreads([]);
      }
    } else {
      const defaultThreads: ForumThread[] = [
        { id: "th-1", author: "Dr. Sagnik Sen", badge: "Carbon Overlord", content: "We must push for active bioremediation at Dhapa landfill! The current methane leak values represent a real hazard during summer peaks.", timestamp: "2h ago", likes: 24, replies: 6 },
        { id: "th-2", author: "Priya Banerjee", badge: "Forest Guardian", content: "The Rohini slope inclinometer is showing slight shifts. Hikers and commuters, please stay cautious on NH-55 route loops.", timestamp: "5h ago", likes: 18, replies: 3 }
      ];
      setForumThreads(defaultThreads);
      window.localStorage.setItem("ecogrid_forum_threads", JSON.stringify(defaultThreads));
    }
  }, []);

  const updateGlobalMetrics = (newPoints: number, newTokens: number) => {
    setPoints(newPoints);
    setTokens(newTokens);
    window.localStorage.setItem("ecogrid_points", newPoints.toString());
    window.localStorage.setItem("ecogrid_tokens", newTokens.toString());
  };

  // Sign carbon-pledge
  const handleSignPledge = (pledge: Pledge) => {
    if (signedPledges.includes(pledge.id)) return;

    const nextPledges = [...signedPledges, pledge.id];
    setSignedPledges(nextPledges);
    window.localStorage.setItem("ecogrid_signed_pledges", JSON.stringify(nextPledges));

    // Award metrics
    const nextPoints = points + pledge.points;
    const nextTokens = tokens + pledge.tokens;
    updateGlobalMetrics(nextPoints, nextTokens);
  };

  // Vote on municipal proposal
  const handleVote = (proposalId: string, choice: "YES" | "NO") => {
    if (votedProposals[proposalId]) return; // already voted

    const nextVotes = { ...votedProposals, [proposalId]: choice };
    setVotedProposals(nextVotes);
    window.localStorage.setItem("ecogrid_voted_proposals", JSON.stringify(nextVotes));

    // Increment proposal counts in state
    const nextProposals = proposals.map((p) => {
      if (p.id === proposalId) {
        return {
          ...p,
          votesYes: choice === "YES" ? p.votesYes + 1 : p.votesYes,
          votesNo: choice === "NO" ? p.votesNo + 1 : p.votesNo,
        };
      }
      return p;
    });
    setProposals(nextProposals);

    // Award minor consensus reward: +10 points, +5 tokens
    const nextPoints = points + 10;
    const nextTokens = tokens + 5;
    updateGlobalMetrics(nextPoints, nextTokens);
  };

  // Add thread post
  const handleSubmitPost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostText.trim()) return;

    const newPost: ForumThread = {
      id: `th-${Date.now()}`,
      author: userEmail,
      badge: points >= 500 ? "Guardian" : points >= 350 ? "Custodian" : "Protector",
      content: newPostText,
      timestamp: "Just now",
      likes: 0,
      replies: 0
    };

    const nextThreads = [newPost, ...forumThreads];
    setForumThreads(nextThreads);
    window.localStorage.setItem("ecogrid_forum_threads", JSON.stringify(nextThreads));

    // Award tiny posting bonus
    const nextPoints = points + 5;
    const nextTokens = tokens + 2;
    updateGlobalMetrics(nextPoints, nextTokens);

    setNewPostText("");
  };

  // Like a post
  const handleLikePost = (postId: string) => {
    const nextThreads = forumThreads.map(th => {
      if (th.id === postId) return { ...th, likes: th.likes + 1 };
      return th;
    });
    setForumThreads(nextThreads);
    window.localStorage.setItem("ecogrid_forum_threads", JSON.stringify(nextThreads));
  };

  if (!mounted) {
    return (
      <div className="flex h-screen items-center justify-center font-bold text-slate-800 dark:text-slate-100 uppercase tracking-widest text-xs">
        Syncing Forum Nodes...
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 space-y-8 max-w-6xl mx-auto selection:bg-[#ff5e8c] selection:text-white pb-24">
      
      {/* HEADER BANNER */}
      <div className="neo-card bg-[#d1fae5] border-4 border-black p-6 sm:p-8 shadow-[6px_6px_0px_0px_#000000] relative overflow-hidden transform rotate-[0.5deg]">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#ff5e8c] rounded-full border-4 border-black -z-10 translate-x-12 -translate-y-12" />
        
        <div className="relative z-10 space-y-2">
          <div className="inline-flex items-center gap-1 bg-[#10b981] text-white border-2 border-black px-2.5 py-0.5 font-black text-[10px] uppercase shadow-[1.5px_1.5px_0px_0px_#000000]">
            <Users className="w-3.5 h-3.5" /> Citizen Collaboration Hub
          </div>
          <h1 className="text-3xl font-black uppercase text-black tracking-tight leading-none mt-1">
            Community consensus
          </h1>
          <p className="text-xs font-bold text-slate-800 uppercase tracking-wide">
            Municipal Policy Drafts • Micro-Pledge Boards
          </p>
          <p className="text-[11px] sm:text-xs font-semibold text-slate-700 max-w-xl pt-2 leading-relaxed">
            Participate in democratic eco-governance. Vote on municipal environmental policies draft bills, sign green carbon offsets pledges, and talk with other citizens in local forums.
          </p>
        </div>
      </div>

      {/* CORE GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* LEFT & CENTER: DISCUSSION FORUM & PROPOSALS (2 COLS) */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* MUNICIPAL PROPOSAL CONSENSUS VOTE CARD */}
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            <div className="pb-4 mb-6 border-b-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
              <div>
                <h2 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2">
                  <Vote className="w-5 h-5 text-purple-500 animate-pulse" />
                  Active Policy Proposals
                </h2>
                <p className="text-[10px] font-extrabold uppercase text-slate-500 tracking-wide mt-1">
                  Cast votes to shape local climate governance budgets. Every vote awards +10 points & +5 tokens.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {proposals.map((prop) => {
                const votedChoice = votedProposals[prop.id];
                const totalVotes = prop.votesYes + prop.votesNo;
                const yesPercentage = totalVotes > 0 ? Math.round((prop.votesYes / totalVotes) * 100) : 0;
                
                return (
                  <div key={prop.id} className="border-3 border-black p-4 rounded-xl bg-[#fdfbf7] dark:bg-slate-800 shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-[9px] font-black uppercase bg-purple-100 text-purple-800 border border-purple-300 px-2 py-0.5 rounded">
                        {prop.district} Node
                      </span>
                      <span className="text-[9px] font-black uppercase text-emerald-600">
                        ● {prop.status}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-xs font-black uppercase text-black dark:text-white leading-tight">
                        {prop.title}
                      </h3>
                      <p className="text-[10.5px] font-medium text-slate-500 dark:text-slate-400 leading-snug">
                        {prop.description}
                      </p>
                    </div>

                    {/* Voting Progress visual */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-[9px] font-black uppercase text-slate-400">
                        <span>Consensus: {yesPercentage}% Yes</span>
                        <span>{totalVotes} Total Votes</span>
                      </div>
                      <div className="w-full h-3 border-2 border-black bg-slate-100 dark:bg-slate-900 rounded-md overflow-hidden flex">
                        <div className="bg-emerald-500 h-full border-r-2 border-black transition-all" style={{ width: `${yesPercentage}%` }} />
                        <div className="bg-rose-400 h-full" style={{ width: `${100 - yesPercentage}%` }} />
                      </div>
                    </div>

                    {/* Voting controls */}
                    <div className="pt-2 border-t border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                      {votedChoice ? (
                        <div className="w-full bg-slate-100 dark:bg-slate-900 border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 py-1.5 text-center text-[10px] font-black uppercase rounded">
                          You voted: <span className={cn("font-black", votedChoice === "YES" ? "text-emerald-600" : "text-rose-500")}>{votedChoice}</span>
                        </div>
                      ) : (
                        <>
                          <button
                            onClick={() => handleVote(prop.id, "YES")}
                            className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white border-2 border-black font-black uppercase text-[10px] py-1.5 rounded shadow-[1.5px_1.5px_0px_0px_#000000]"
                          >
                            Aye / Support
                          </button>
                          <button
                            onClick={() => handleVote(prop.id, "NO")}
                            className="flex-1 bg-rose-500 hover:bg-rose-600 text-white border-2 border-black font-black uppercase text-[10px] py-1.5 rounded shadow-[1.5px_1.5px_0px_0px_#000000]"
                          >
                            Nay / Oppose
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* ACTIVE DISCUSSION FORUM CARD */}
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            <h2 className="text-lg font-black uppercase text-black dark:text-white flex items-center gap-2 pb-4 mb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700">
              <MessageSquare className="w-5 h-5 text-cyan-500" />
              Citizen Discussion Feed
            </h2>

            {/* Posting Form */}
            <form onSubmit={handleSubmitPost} className="pb-6 border-b-2 border-dashed border-slate-200 dark:border-slate-700 mb-6 flex gap-3">
              <div className="size-8 rounded-full bg-[#ffe500] border-2 border-black flex items-center justify-center font-black text-black text-xs shrink-0 mt-1 uppercase">
                {userEmail.charAt(0)}
              </div>
              <div className="flex-1 space-y-2">
                <textarea
                  rows={2}
                  value={newPostText}
                  onChange={(e) => setNewPostText(e.target.value)}
                  placeholder="Share localized telemetry observations, post questions or eco-accomplishments..."
                  className="w-full bg-[#fdfbf7] dark:bg-slate-800 border-2 border-black p-2.5 font-bold text-xs outline-none focus:shadow-[2px_2px_0px_0px_#06b6d4] dark:text-white"
                  required
                />
                <button
                  type="submit"
                  className="bg-[#06b6d4] text-white border-2 border-black font-black uppercase text-[10px] px-4 py-2 hover:translate-y-[1px] hover:shadow-none shadow-[2px_2px_0px_0px_#000000] transition-all flex items-center gap-1.5"
                >
                  <Send className="w-3 h-3" /> Post to Node feed
                </button>
              </div>
            </form>

            {/* List of posts */}
            <div className="space-y-4 max-h-[350px] overflow-y-auto pr-1 [scrollbar-width:thin]">
              {forumThreads.map((th) => (
                <div key={th.id} className="border-2 border-black p-4 bg-[#fdfbf7] dark:bg-slate-800 rounded-xl space-y-2 shadow-[2px_2px_0px_0px_#000000] dark:shadow-[2px_2px_0px_0px_#ffffff]">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="size-6 rounded-full bg-slate-200 border border-black flex items-center justify-center text-[10px] font-black text-black">
                        {th.author.charAt(0).toUpperCase()}
                      </div>
                      <div className="leading-tight">
                        <span className="text-[10px] font-black block text-black dark:text-white">{th.author}</span>
                        <span className="text-[8px] font-bold text-slate-400 uppercase">{th.badge}</span>
                      </div>
                    </div>
                    <span className="text-[8px] font-bold text-slate-400 uppercase flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" /> {th.timestamp}
                    </span>
                  </div>

                  <p className="text-[10.5px] font-medium text-slate-600 dark:text-slate-300 leading-relaxed">
                    {th.content}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-slate-700 flex items-center gap-4 text-[9px] font-black uppercase text-slate-400">
                    <button 
                      onClick={() => handleLikePost(th.id)}
                      className="hover:text-[#ff5e8c] flex items-center gap-1 transition-colors"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" /> {th.likes} Likes
                    </button>
                    <div className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" /> {th.replies} Replies
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: PLEDGE REGISTRY (1 COL) */}
        <div className="space-y-6">
          <div className="neo-card bg-white dark:bg-slate-900 border-4 border-black p-6 shadow-[6px_6px_0px_0px_#000000] dark:shadow-[6px_6px_0px_0px_#ffffff] rounded-2xl">
            <h2 className="text-sm font-black uppercase text-black dark:text-white flex items-center gap-2 pb-4 mb-4 border-b-2 border-dashed border-slate-200 dark:border-slate-700">
              <PenTool className="w-4 h-4 text-[#ff5e8c]" />
              Eco-Pledge Registry
            </h2>
            <p className="text-[10.5px] font-semibold text-slate-500 uppercase pb-4 mb-2">
              Commit to individual and domestic carbon footprint offset targets. Earn rewards upon registration.
            </p>

            <div className="space-y-4">
              {ecoPledges.map((pld) => {
                const isSigned = signedPledges.includes(pld.id);
                return (
                  <div 
                    key={pld.id} 
                    className={cn(
                      "border-2 border-black p-4 rounded-xl flex flex-col justify-between gap-3 shadow-[2.5px_2.5px_0px_0px_#000000] dark:shadow-[2.5px_2.5px_0px_0px_#ffffff] transition-all",
                      isSigned ? "bg-emerald-50 dark:bg-emerald-950/20 border-emerald-500" : "bg-[#fdfbf7] dark:bg-slate-800"
                    )}
                  >
                    <div className="space-y-1">
                      <h3 className="text-xs font-black uppercase text-black dark:text-white leading-tight">
                        {pld.title}
                      </h3>
                      <p className="text-[10px] font-medium text-slate-500 dark:text-slate-400 leading-snug">
                        {pld.description}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-between">
                      <span className="text-[9px] font-black text-slate-400 uppercase">
                        +{pld.points} pts / +{pld.tokens} tokens
                      </span>
                      {isSigned ? (
                        <div className="text-emerald-600 text-[10px] font-black uppercase flex items-center gap-0.5">
                          <Check className="w-3.5 h-3.5 stroke-[3px]" /> Signed
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleSignPledge(pld)}
                          className="bg-[#ffe500] text-black border-2 border-black font-black uppercase text-[9px] px-3 py-1 hover:translate-y-[0.5px] hover:shadow-none shadow-[1.5px_1.5px_0px_0px_#000000] transition-all"
                        >
                          Sign Pledge
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="bg-slate-50 dark:bg-slate-900 border-2 border-black p-4 rounded-xl shadow-[3px_3px_0px_0px_#000000] dark:shadow-[3px_3px_0px_0px_#ffffff] flex items-start gap-2.5">
            <Info className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <span className="text-[9px] font-black uppercase text-slate-400 block">Civic Consensus</span>
              <p className="text-[9.5px] font-semibold text-slate-500 leading-tight">
                Policy consensus drafts require a 75% YES threshold to be escalated directly to the Admin command room for budget allocations.
              </p>
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}
