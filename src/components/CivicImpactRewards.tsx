import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { useRewards } from "./RewardsContext";
import { 
  LEVEL_THRESHOLDS, 
  getXpProgress, 
  getBadgeColorClass,
  getLeaderboard
} from "../utils/rewardsManager";
import { ResidentUser } from "../types";
import { 
  Trophy, 
  Award, 
  Sparkles, 
  TrendingUp, 
  Target, 
  History, 
  Users, 
  CheckCircle2, 
  Zap, 
  Flame, 
  Shield, 
  Activity, 
  UserCheck, 
  MessageSquare, 
  Heart, 
  Star, 
  Crown,
  ChevronRight,
  ArrowUpRight,
  Search,
  Calendar,
  Compass,
  FileText
} from "lucide-react";
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

function parseBoldText(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g);
  return parts.map((part, i) => {
    if (i % 2 === 1) {
      return <strong key={i} className="text-emerald-400 font-extrabold">{part}</strong>;
    }
    return part;
  });
}

function SimpleMarkdown({ text }: { text: string }) {
  const lines = text.split("\n");
  return (
    <div className="space-y-2.5 text-neutral-300 text-xs leading-relaxed">
      {lines.map((line, idx) => {
        const trimmed = line.trim();
        if (trimmed.startsWith("###")) {
          return (
            <h4 key={idx} className="text-xs font-bold text-emerald-400 uppercase tracking-wider mt-4 first:mt-0 flex items-center gap-1.5 font-mono">
              {trimmed.replace(/^###\s*/, "")}
            </h4>
          );
        }
        if (trimmed.startsWith("##")) {
          return (
            <h3 key={idx} className="text-sm font-black text-white mt-5 first:mt-0 text-emerald-400 flex items-center gap-1.5">
              {trimmed.replace(/^##\s*/, "")}
            </h3>
          );
        }
        if (trimmed.startsWith("-") || trimmed.startsWith("*")) {
          const content = trimmed.replace(/^[-*]\s*/, "");
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-emerald-500 font-bold mt-0.5">•</span>
              <span>{parseBoldText(content)}</span>
            </div>
          );
        }
        if (/^\d+\./.test(trimmed)) {
          const content = trimmed.replace(/^\d+\.\s*/, "");
          const match = trimmed.match(/^(\d+)\./);
          const num = match ? match[1] : "1";
          return (
            <div key={idx} className="flex items-start gap-2 pl-2">
              <span className="text-emerald-400 font-mono font-bold">{num}.</span>
              <span>{parseBoldText(content)}</span>
            </div>
          );
        }
        if (trimmed === "") {
          return <div key={idx} className="h-1" />;
        }
        return <p key={idx}>{parseBoldText(line)}</p>;
      })}
    </div>
  );
}

interface CivicImpactRewardsProps {
  currentUser: ResidentUser | null;
  setView: (view: any) => void;
}

export default function CivicImpactRewards({ currentUser, setView }: CivicImpactRewardsProps) {
  const { rewards, triggerRewardAction, awardPointsManual } = useRewards();
  const [activeTab, setActiveTab] = useState<"overview" | "leaderboard" | "achievements" | "missions">("overview");
  const [inviteEmail, setInviteEmail] = useState("");
  const [inviteSuccess, setInviteSuccess] = useState(false);

  const [summary, setSummary] = useState<string>("");
  const [loadingSummary, setLoadingSummary] = useState<boolean>(false);

  const fetchWeeklySummary = async () => {
    if (!rewards || !currentUser) return;
    setLoadingSummary(true);
    try {
      const res = await fetch("/api/weekly-summary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          points: rewards.points,
          reputation: rewards.reputation,
          badge: rewards.badge,
          level: rewards.level,
          reportsSubmitted: rewards.reportsSubmitted,
          reportsVerified: rewards.reportsVerified,
          issuesResolved: rewards.issuesResolved,
          streak: rewards.streak,
          name: currentUser.name,
        }),
      });
      const data = await res.json();
      setSummary(data.summary || "");
    } catch (e) {
      console.error("Error fetching weekly summary:", e);
    } finally {
      setLoadingSummary(false);
    }
  };

  React.useEffect(() => {
    if (rewards && currentUser) {
      fetchWeeklySummary();
    }
  }, [rewards?.points, currentUser?.id]);

  if (!currentUser || !rewards) {
    return (
      <div className="glass-panel p-8 rounded-3xl text-center max-w-lg mx-auto border border-white/5 space-y-6 my-10">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 flex items-center justify-center mx-auto">
          <Shield className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-xl font-bold text-white">Access Restricted</h3>
          <p className="text-xs text-neutral-400 leading-relaxed">
            Please log in with your Resident Credentials to view your Civic Impact rewards, rank progress, and achievement history.
          </p>
        </div>
        <button
          onClick={() => setView("login")}
          className="px-6 py-2.5 bg-purple-500 hover:bg-purple-600 text-white font-bold text-xs rounded-xl transition cursor-pointer"
        >
          Sign In to Portal
        </button>
      </div>
    );
  }

  // XP Progress Calculation
  const xp = getXpProgress(rewards.points);

  // Dynamic Leaderboard list
  const leaderboardList = getLeaderboard(rewards.points, currentUser.name, currentUser.id);

  // Auto compute city-wide goal percentages with realistic progress plus live-synced reports if needed
  const cityGoals = [
    { id: "potholes", title: "Fix 100 Potholes", description: "Repair road segments across MG Road & Bandra Central", progress: 68 + Math.min(20, rewards.issuesResolved), target: 100, category: "Infrastructure", icon: "Flame" },
    { id: "trees", title: "Plant 100 Trees", description: "Citizen-led greening campaign along coastal corridor", progress: 42, target: 100, category: "Environment", icon: "Compass" },
    { id: "complaints", title: "Resolve 500 Complaints", description: "Resolve flagged ward incidents within municipal SLA", progress: 385 + Math.min(100, rewards.issuesResolved), target: 500, category: "Muncipality", icon: "Shield" },
    { id: "garbage", title: "Garbage-Free Ward 12", description: "Zero reports of open overflowing commercial trash dumps", progress: 85, target: 100, category: "Sanitation", icon: "CheckCircle" },
  ];

  // Dynamic mock weekly activity counts for graph
  const weeklyActivityData = [
    { day: "Mon", reports: 2, verifications: 4, points: 140 },
    { day: "Tue", reports: 4, verifications: 6, points: 260 },
    { day: "Wed", reports: 3, verifications: 5, points: 190 },
    { day: "Thu", reports: 5, verifications: 9, points: 370 },
    { day: "Fri", reports: 4, verifications: 8, points: 280 },
    { day: "Sat", reports: 6, verifications: 12, points: 430 },
    { day: "Sun", reports: rewards.reportsSubmitted, verifications: rewards.reportsVerified, points: rewards.points % 500 },
  ];

  // Map lucide icon string dynamically
  const renderAchievementIcon = (iconName: string) => {
    switch (iconName) {
      case "FileText": return <FileText className="w-5 h-5" />;
      case "CheckSquare": return <CheckCircle2 className="w-5 h-5" />;
      case "Award": return <Award className="w-5 h-5" />;
      case "Shield": return <Shield className="w-5 h-5" />;
      case "Flame": return <Flame className="w-5 h-5" />;
      case "UserCheck": return <UserCheck className="w-5 h-5" />;
      case "Sparkles": return <Sparkles className="w-5 h-5" />;
      default: return <Star className="w-5 h-5" />;
    }
  };

  const handleSendInvite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inviteEmail.trim()) return;
    
    // Reward points for inviting citizen (+25)
    triggerRewardAction("invite");
    setInviteSuccess(true);
    setInviteEmail("");
    setTimeout(() => setInviteSuccess(false), 4000);
  };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      
      {/* HEADER HERO */}
      <div className="relative overflow-hidden bg-gradient-to-r from-emerald-950/20 via-[#0a0f18]/90 to-[#0e071c]/50 p-8 rounded-3xl border border-emerald-500/20 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-full font-mono text-[10px] uppercase font-bold tracking-wider animate-pulse flex items-center gap-1">
              <Zap className="w-3 h-3 fill-emerald-400" /> Civic Impact Hub
            </span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Reputation & <span className="text-emerald-400">Civic Impact</span>
          </h1>
          <p className="text-xs text-neutral-400 max-w-lg leading-relaxed">
            Earn points, increase your trust score, complete community missions, and climb the civic ladder by actively improving municipal safety and reporting issues.
          </p>
        </div>

        {/* Level & Rank Badge Widget */}
        <div className="flex items-center gap-4 bg-black/40 border border-white/5 p-4 rounded-2xl relative z-10 shrink-0">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center font-black text-lg text-black shadow-lg shadow-emerald-500/10">
            Lvl {rewards.level}
          </div>
          <div>
            <span className="block text-[10px] text-neutral-500 uppercase font-mono font-bold">Current Ranking</span>
            <span className="block text-sm font-bold text-white">Rank #{rewards.weeklyRank} in Ward</span>
            <span className="block text-[11px] text-emerald-400 font-mono mt-0.5">⭐ {rewards.points} Lifetime XP</span>
          </div>
        </div>
      </div>

      {/* PORTAL NAVIGATION TAB BAR */}
      <div className="flex flex-wrap gap-2 p-1 bg-black/35 rounded-2xl border border-white/5 max-w-xl">
        <button
          onClick={() => setActiveTab("overview")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === "overview" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Activity className="w-4 h-4" /> Overview & Profile
        </button>

        <button
          onClick={() => setActiveTab("leaderboard")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === "leaderboard" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Trophy className="w-4 h-4" /> Leaderboard
        </button>

        <button
          onClick={() => setActiveTab("achievements")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === "achievements" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Award className="w-4 h-4" /> Achievements
        </button>

        <button
          onClick={() => setActiveTab("missions")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === "missions" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "text-neutral-400 hover:text-white"
          }`}
        >
          <Target className="w-4 h-4" /> Missions & Goals
        </button>
      </div>

      {/* TAB CONTENT */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.2 }}
        >
          {activeTab === "overview" && (
            <div className="space-y-8">
              {/* AI WEEKLY CONTRIBUTION SUMMARY CENTERPIECE */}
              <div className="glass-panel p-6 rounded-3xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/10 via-black/40 to-neutral-900/10 space-y-4 relative overflow-hidden group">
                <div className="absolute inset-0 bg-gradient-to-b from-emerald-500/5 to-transparent pointer-events-none" />
                <div className="flex justify-between items-center relative z-10">
                  <div className="flex items-center gap-2">
                    <div className="p-2 bg-emerald-500/15 border border-emerald-500/35 text-emerald-400 rounded-xl">
                      <Sparkles className="w-5 h-5 text-emerald-400 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-sm font-black text-white flex items-center gap-2">
                        AI Weekly Impact Reportcard
                      </h3>
                      <p className="text-[10px] text-emerald-400/80 font-mono uppercase tracking-wider font-bold">Personalized Civic Analysis</p>
                    </div>
                  </div>
                  
                  <button 
                    onClick={fetchWeeklySummary}
                    disabled={loadingSummary}
                    className="p-1.5 bg-neutral-900 hover:bg-neutral-800 border border-white/5 rounded-lg text-neutral-400 hover:text-emerald-400 transition cursor-pointer flex items-center gap-1.5 text-[10px] font-mono font-bold"
                  >
                    <Sparkles className={`w-3.5 h-3.5 ${loadingSummary ? 'animate-spin text-emerald-400' : ''}`} />
                    Recalculate
                  </button>
                </div>

                <div className="relative z-10 border-t border-white/5 pt-4">
                  {loadingSummary ? (
                    <div className="py-6 space-y-3">
                      <div className="h-4 bg-neutral-800 rounded-md w-3/4 animate-pulse" />
                      <div className="h-3 bg-neutral-800 rounded-md w-5/6 animate-pulse" />
                      <div className="h-3 bg-neutral-800 rounded-md w-2/3 animate-pulse" />
                    </div>
                  ) : (
                    <SimpleMarkdown text={summary} />
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* PROFILE CARD */}
              <div className="lg:col-span-1 space-y-6">
                <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-6 relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-xl pointer-events-none group-hover:bg-emerald-500/15 transition-all" />
                  
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-400 to-teal-500 flex items-center justify-center font-black text-xl text-black shadow-lg">
                        {currentUser.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      {rewards.streak > 1 && (
                        <span className="absolute -bottom-1 -right-1 bg-orange-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full flex items-center gap-0.5 shadow">
                          <Flame className="w-3 h-3 fill-white" /> {rewards.streak}
                        </span>
                      )}
                    </div>
                    <div>
                      <h3 className="text-base font-extrabold text-white">{currentUser.name}</h3>
                      <span className="block text-[11px] font-mono text-neutral-400 mt-0.5">📍 {currentUser.ward} Resident</span>
                      
                      {/* Active Badge pill */}
                      <span className={`inline-block mt-2 text-[10px] font-bold px-2 py-0.5 rounded-md border ${getBadgeColorClass(rewards.badge)}`}>
                        {rewards.badge}
                      </span>
                    </div>
                  </div>

                  {/* XP ProgressBar */}
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs">
                      <span className="text-neutral-400 font-bold">Level Progress</span>
                      <span className="font-mono text-emerald-400 font-bold">
                        {rewards.points} / {xp.max} XP
                      </span>
                    </div>
                    <div className="h-2 w-full bg-neutral-900 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500" 
                        style={{ width: `${xp.percent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                      <span>Lvl {rewards.level}</span>
                      <span>{Math.round(100 - xp.percent)}% to Level {rewards.level + 1}</span>
                    </div>
                  </div>

                  {/* Detailed statistics grid */}
                  <div className="grid grid-cols-2 gap-3 pt-2">
                    <div className="bg-neutral-900/40 border border-white/5 p-3 rounded-2xl">
                      <span className="block text-[10px] font-mono text-neutral-500 uppercase">Trust Reputation</span>
                      <span className="block text-base font-black text-emerald-400 mt-1">{rewards.reputation}%</span>
                      <span className="text-[9px] text-neutral-500 block leading-tight mt-0.5">High Citizen Credibility</span>
                    </div>

                    <div className="bg-neutral-900/40 border border-white/5 p-3 rounded-2xl">
                      <span className="block text-[10px] font-mono text-neutral-500 uppercase">Reports Filed</span>
                      <span className="block text-base font-black text-white mt-1">{rewards.reportsSubmitted}</span>
                      <span className="text-[9px] text-neutral-500 block leading-tight mt-0.5">+{rewards.reportsSubmitted * 50} Impact XP</span>
                    </div>

                    <div className="bg-neutral-900/40 border border-white/5 p-3 rounded-2xl">
                      <span className="block text-[10px] font-mono text-neutral-500 uppercase">Vouch Verifications</span>
                      <span className="block text-base font-black text-white mt-1">{rewards.reportsVerified}</span>
                      <span className="text-[9px] text-neutral-500 block leading-tight mt-0.5">+{rewards.reportsVerified * 30} Impact XP</span>
                    </div>

                    <div className="bg-neutral-900/40 border border-white/5 p-3 rounded-2xl">
                      <span className="block text-[10px] font-mono text-neutral-500 uppercase">Resolved Issues</span>
                      <span className="block text-base font-black text-emerald-400 mt-1">{rewards.issuesResolved}</span>
                      <span className="text-[9px] text-neutral-500 block leading-tight mt-0.5">+{rewards.issuesResolved * 100} Impact XP</span>
                    </div>
                  </div>
                </div>

                {/* INVITE CITIZENS WIDGET */}
                <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-emerald-400" /> Invite Other Citizens
                    </h4>
                    <p className="text-[11px] text-neutral-400 leading-relaxed">
                      Expand your local ward protection circle. Each successfully invited voter or resident nets you +25 Civic Impact Points.
                    </p>
                  </div>

                  <form onSubmit={handleSendInvite} className="space-y-2">
                    <div className="relative">
                      <input
                        type="email"
                        required
                        value={inviteEmail}
                        onChange={(e) => setInviteEmail(e.target.value)}
                        placeholder="neighbor@civicsync.org"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500/40 transition"
                      />
                    </div>
                    <button
                      type="submit"
                      className="w-full py-2 bg-emerald-500 hover:bg-emerald-600 text-black font-extrabold text-xs rounded-xl transition cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      Send Portal Invitation (+25 XP)
                    </button>
                  </form>

                  {inviteSuccess && (
                    <p className="text-[10px] text-emerald-400 font-bold bg-emerald-500/10 p-2.5 rounded-lg border border-emerald-500/20 text-center">
                      ✓ Invitation dispatched! +25 Civic Impact Points awarded to your profile.
                    </p>
                  )}
                </div>
              </div>

              {/* ANALYTICS & RECENT HISTORY TIMELINE */}
              <div className="lg:col-span-2 space-y-6">
                
                {/* INTERACTIVE WEEKLY PROGRESS GRAPH */}
                <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="text-sm font-bold text-white">Weekly Civic Performance</h3>
                      <p className="text-[11px] text-neutral-500">Visualization of XP rewards generated by your reports & audits</p>
                    </div>
                    <span className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] rounded-lg">
                      +{(rewards.points % 400) + 120} XP This Week
                    </span>
                  </div>

                  <div className="h-52 w-full pt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={weeklyActivityData} margin={{ top: 5, right: 5, left: -25, bottom: 0 }}>
                        <defs>
                          <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                            <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                          </linearGradient>
                        </defs>
                        <XAxis dataKey="day" stroke="#525252" fontSize={10} fontClassName="font-mono" />
                        <YAxis stroke="#525252" fontSize={10} fontClassName="font-mono" />
                        <Tooltip 
                          contentStyle={{ backgroundColor: "#0b081c", border: "1px solid rgba(255,255,255,0.08)", borderRadius: "12px" }}
                          labelStyle={{ color: "#a3a3a3", fontFamily: "monospace", fontSize: "10px" }}
                          itemStyle={{ color: "#10b981", fontSize: "11px", fontWeight: "bold" }}
                        />
                        <Area type="monotone" dataKey="points" name="Impact Points" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorPoints)" />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* LEDGER REWARD HISTORY */}
                <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-4">
                  <div className="flex justify-between items-center">
                    <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                      <History className="w-4 h-4 text-emerald-400" /> Reward Audit Timeline
                    </h3>
                    <span className="text-[10px] font-mono text-neutral-500">Showing last 6 ledger entries</span>
                  </div>

                  <div className="space-y-2.5 max-h-[280px] overflow-y-auto pr-1">
                    {rewards.history.length === 0 ? (
                      <div className="text-center py-8 text-xs text-neutral-500">
                        No rewards history logged yet. Go file a report or verify an issue to earn points!
                      </div>
                    ) : (
                      rewards.history.slice(0, 6).map((item) => (
                        <div 
                          key={item.id} 
                          className="flex justify-between items-center p-3 bg-black/25 border border-white/5 rounded-2xl text-xs hover:border-emerald-500/10 transition"
                        >
                          <div className="space-y-1">
                            <span className="block font-bold text-neutral-200">{item.action}</span>
                            <span className="block text-[9px] font-mono text-neutral-500 flex items-center gap-1">
                              <Calendar className="w-3 h-3 text-neutral-500" /> {new Date(item.date).toLocaleString()}
                            </span>
                          </div>
                          
                          <div className="text-right shrink-0">
                            <span className="inline-block bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-xs font-bold px-2.5 py-1 rounded-lg">
                              +{item.pointsEarned} XP
                            </span>
                            {item.badgeEarned && (
                              <span className="block text-[9px] text-purple-400 font-bold mt-1 font-mono">
                                👑 Unlocked: {item.badgeEarned}
                              </span>
                            )}
                            {item.levelUp && (
                              <span className="block text-[9px] text-yellow-400 font-bold mt-1 font-mono animate-pulse">
                                🚀 Reached Level {item.levelUp}!
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

          {/* LEADERBOARD VIEW */}
          {activeTab === "leaderboard" && (
            <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-6">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <Trophy className="w-5 h-5 text-emerald-400" /> Ward Top 10 Leaderboard
                  </h3>
                  <p className="text-xs text-neutral-400">Citizens with highest confirmed points, verified reports, and civic accuracy index.</p>
                </div>
                
                <div className="flex gap-2">
                  <span className="text-[10px] text-neutral-400 px-3 py-1.5 bg-black/40 border border-white/5 rounded-xl font-mono">
                    Weekly reset in: <span className="text-emerald-400 font-bold">3 days, 8 hrs</span>
                  </span>
                </div>
              </div>

              {/* List table */}
              <div className="space-y-2">
                <div className="grid grid-cols-12 gap-2 text-[10px] uppercase font-mono font-bold text-neutral-500 px-4 py-2">
                  <div className="col-span-1">Rank</div>
                  <div className="col-span-5 sm:col-span-6">Citizen</div>
                  <div className="col-span-3 sm:col-span-2 text-right">Reputation</div>
                  <div className="col-span-3 font-bold text-right text-emerald-400">Impact XP</div>
                </div>

                <div className="space-y-2">
                  {leaderboardList.map((entry, index) => {
                    const isSelf = entry.id === currentUser.id;
                    const isTop3 = index < 3;
                    
                    return (
                      <motion.div
                        key={entry.id}
                        layout
                        className={`grid grid-cols-12 gap-2 items-center p-3.5 rounded-2xl text-xs border transition ${
                          isSelf 
                            ? "bg-emerald-500/10 border-emerald-500/30 text-white font-bold" 
                            : "bg-black/35 border-white/5 text-neutral-300 hover:border-white/10"
                        }`}
                      >
                        <div className="col-span-1 font-mono font-bold flex items-center gap-1.5">
                          {index === 0 ? (
                            <Crown className="w-4 h-4 text-yellow-400 shrink-0" />
                          ) : index === 1 ? (
                            <div className="w-4 h-4 rounded-full bg-slate-300 text-black text-[10px] font-black flex items-center justify-center shrink-0">2</div>
                          ) : index === 2 ? (
                            <div className="w-4 h-4 rounded-full bg-amber-600 text-black text-[10px] font-black flex items-center justify-center shrink-0">3</div>
                          ) : (
                            <span className="text-neutral-500 pl-1">{index + 1}</span>
                          )}
                        </div>

                        <div className="col-span-5 sm:col-span-6 flex items-center gap-3">
                          <div className={`w-8 h-8 rounded-lg bg-gradient-to-tr ${entry.avatarColor || "from-neutral-700 to-neutral-800"} text-black flex items-center justify-center font-black text-xs shrink-0`}>
                            {entry.name.split(" ").map(n => n[0]).join("")}
                          </div>
                          <div className="min-w-0">
                            <span className="block font-bold text-white truncate text-xs flex items-center gap-1.5">
                              {entry.name}
                              {isSelf && (
                                <span className="text-[8px] bg-emerald-500 text-black font-extrabold px-1 py-0.2 rounded uppercase tracking-wider scale-95 origin-left">
                                  You
                                </span>
                              )}
                            </span>
                            <span className="block text-[10px] text-neutral-500 font-mono">{entry.badge}</span>
                          </div>
                        </div>

                        <div className="col-span-3 sm:col-span-2 text-right font-mono font-bold text-neutral-400">
                          🎯 {entry.reputation}%
                        </div>

                        <div className="col-span-3 text-right font-mono text-emerald-400 font-bold text-sm">
                          {entry.points} XP
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ACHIEVEMENTS LIST */}
          {activeTab === "achievements" && (
            <div className="space-y-6">
              
              <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-2">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Award className="w-5 h-5 text-emerald-400" /> Civic Milestones & Badges
                </h3>
                <p className="text-xs text-neutral-400">Unlock durable accomplishments that will be recorded in municipal registries forever.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {rewards.achievements.map((ach) => (
                  <div 
                    key={ach.id} 
                    className={`glass-panel p-5 rounded-2xl border transition flex items-start gap-4 relative overflow-hidden group ${
                      ach.unlocked 
                        ? "border-emerald-500/20 bg-emerald-950/5 hover:bg-emerald-950/10" 
                        : "border-white/5 bg-black/40 opacity-60"
                    }`}
                  >
                    <div className={`p-2.5 rounded-xl border shrink-0 ${
                      ach.unlocked 
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                        : "bg-neutral-900 border-neutral-800 text-neutral-600"
                    }`}>
                      {renderAchievementIcon(ach.icon)}
                    </div>

                    <div className="space-y-1 min-w-0">
                      <h4 className="text-xs font-bold text-white flex items-center gap-1">
                        {ach.title}
                        {ach.unlocked && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                      </h4>
                      <p className="text-[11px] text-neutral-400 leading-relaxed">
                        {ach.description}
                      </p>
                      
                      {ach.unlocked ? (
                        <span className="block text-[9px] text-emerald-500 font-mono font-bold mt-1">
                          Unlocked: {ach.unlockedDate}
                        </span>
                      ) : (
                        <span className="block text-[9px] text-neutral-500 font-mono mt-1">
                          🔒 Milestone Locked
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* MISSIONS & CITY GOALS */}
          {activeTab === "missions" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              
              {/* WEEKLY MISSIONS */}
              <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Target className="w-4.5 h-4.5 text-emerald-400" /> Weekly Community Missions
                  </h3>
                  <p className="text-[11px] text-neutral-400">Complete challenges in Ward 12 to earn substantial bonus rewards.</p>
                </div>

                <div className="space-y-4">
                  {rewards.missions.map((mission) => {
                    const progressPercent = Math.min(100, Math.round((mission.progress / mission.target) * 100));
                    
                    return (
                      <div 
                        key={mission.id} 
                        className={`p-4 bg-black/30 rounded-2xl border transition ${
                          mission.completed 
                            ? "border-emerald-500/20 bg-emerald-500/5" 
                            : "border-white/5 hover:border-white/10"
                        }`}
                      >
                        <div className="flex justify-between items-start gap-4">
                          <div className="space-y-1">
                            <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                              {mission.title}
                              {mission.completed && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                            </h4>
                            <p className="text-[11px] text-neutral-400 leading-relaxed">
                              {mission.description}
                            </p>
                          </div>

                          <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded shrink-0">
                            +{mission.rewardPoints} XP
                          </span>
                        </div>

                        {/* Progress Bar */}
                        <div className="mt-3.5 space-y-1.5">
                          <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-emerald-500 rounded-full transition-all" 
                              style={{ width: `${progressPercent}%` }}
                            />
                          </div>
                          <div className="flex justify-between text-[10px] font-mono text-neutral-500">
                            <span>Progress: {mission.progress} / {mission.target}</span>
                            <span>{progressPercent}% Complete</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* CITY-WIDE GOALS */}
              <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-6">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Crown className="w-4.5 h-4.5 text-yellow-400" /> Ward-Wide Strategic Goals
                  </h3>
                  <p className="text-[11px] text-neutral-400">Aggregated real-time collective targets to transform our local municipality.</p>
                </div>

                <div className="space-y-4">
                  {cityGoals.map((goal) => {
                    const percent = Math.min(100, Math.round((goal.progress / goal.target) * 100));
                    
                    return (
                      <div key={goal.id} className="p-4 bg-black/25 border border-white/5 rounded-2xl space-y-3 hover:border-white/10 transition">
                        <div className="flex justify-between items-start gap-3">
                          <div>
                            <span className="text-[9px] font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/10 px-2 py-0.5 rounded uppercase font-bold">
                              {goal.category}
                            </span>
                            <h4 className="text-xs font-bold text-white mt-1.5">{goal.title}</h4>
                            <p className="text-[10.5px] text-neutral-500 leading-relaxed mt-0.5">{goal.description}</p>
                          </div>

                          <div className="text-right">
                            <span className="block text-sm font-black text-white font-mono">{percent}%</span>
                            <span className="block text-[9px] font-mono text-neutral-500">{goal.progress}/{goal.target}</span>
                          </div>
                        </div>

                        {/* Goal progress */}
                        <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-1000" 
                            style={{ width: `${percent}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
