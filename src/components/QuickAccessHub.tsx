import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  BarChart3, 
  Bot, 
  Map, 
  Users, 
  Trophy, 
  Store, 
  ShieldCheck, 
  Calendar, 
  Vote, 
  ShieldAlert, 
  Newspaper, 
  Wind, 
  Settings as SettingsIcon, 
  User as UserIcon,
  Star, 
  Search, 
  Clock, 
  X, 
  Sparkles, 
  ArrowRight,
  TrendingUp,
  Activity,
  Heart,
  Droplets,
  AlertCircle,
  ChevronRight
} from "lucide-react";

// Map icon string dynamically to actual Lucide component
const IconMap: Record<string, React.ComponentType<any>> = {
  BarChart3,
  Bot,
  Map,
  Users,
  Trophy,
  Store,
  ShieldCheck,
  Calendar,
  Vote,
  ShieldAlert,
  Newspaper,
  Wind,
  Settings: SettingsIcon,
  User: UserIcon
};

interface FeatureItem {
  id: string;
  title: string;
  description: string;
  iconName: string;
  status: string;
  badge: string;
  color: string;
  requiresAuth: boolean;
}

interface QuickAccessHubProps {
  setView: (view: any) => void;
  currentUser: any;
}

export default function QuickAccessHub({ setView, currentUser }: QuickAccessHubProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [pinnedIds, setPinnedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("civicsync_pinned_features");
    return saved ? JSON.parse(saved) : ["ai-assistant", "analytics", "connect"];
  });
  const [recentlyUsedIds, setRecentlyUsedIds] = useState<string[]>(() => {
    const saved = localStorage.getItem("civicsync_recently_used");
    return saved ? JSON.parse(saved) : [];
  });
  const [aqiModalOpen, setAqiModalOpen] = useState(false);
  const [authWarningOpen, setAuthWarningOpen] = useState(false);
  const [pendingFeature, setPendingFeature] = useState<string | null>(null);

  // Save pinned state
  useEffect(() => {
    localStorage.setItem("civicsync_pinned_features", JSON.stringify(pinnedIds));
  }, [pinnedIds]);

  // Save recently used state
  useEffect(() => {
    localStorage.setItem("civicsync_recently_used", JSON.stringify(recentlyUsedIds));
  }, [recentlyUsedIds]);

  const featuresList: FeatureItem[] = [
    {
      id: "analytics",
      title: "Analytics Dashboard",
      description: "Algorithmic tracking of urban assets, municipal response times, & resolved citizen reports.",
      iconName: "BarChart3",
      status: "Active",
      badge: "Live Metrics",
      color: "from-blue-500 to-indigo-600",
      requiresAuth: true
    },
    {
      id: "ai-assistant",
      title: "AI Assistant",
      description: "Deploy CivicSync AI to query municipal guidelines, draft complaints, & access safety protocols.",
      iconName: "Bot",
      status: "Active",
      badge: "Gemini 2.5",
      color: "from-purple-500 to-pink-500",
      requiresAuth: true
    },
    {
      id: "map",
      title: "Community Map",
      description: "Explore geolocated incidents, active repair work, & infrastructure hot-zones in your local ward.",
      iconName: "Map",
      status: "Active",
      badge: "Vector Live",
      color: "from-teal-500 to-emerald-500",
      requiresAuth: true
    },
    {
      id: "connect",
      title: "CivicConnect Forum",
      description: "Discuss local developments, host ward forums, & interact with verified neighbors in real time.",
      iconName: "Users",
      status: "Active",
      badge: "Ward Portal",
      color: "from-indigo-500 to-violet-600",
      requiresAuth: true
    },
    {
      id: "rewards",
      title: "Rewards & Leaderboard",
      description: "Earn community impact points for verifying resolutions & leading civic cleanup drives.",
      iconName: "Trophy",
      status: "Active",
      badge: "₹15,000 Pool",
      color: "from-amber-500 to-orange-600",
      requiresAuth: true
    },
    {
      id: "marketplace",
      title: "Civic Marketplace",
      description: "Exchange municipal tasks, hire trusted contractors, & lease neighborhood cleanup gear.",
      iconName: "Store",
      status: "Active",
      badge: "Trading Live",
      color: "from-purple-500 to-indigo-500",
      requiresAuth: true
    },
    {
      id: "command-center",
      title: "Officer Command",
      description: "Authorized digital workspace for municipal officials to review files & dispatch crews.",
      iconName: "ShieldCheck",
      status: "Restricted",
      badge: "Official Only",
      color: "from-rose-500 to-red-600",
      requiresAuth: true
    },
    {
      id: "events",
      title: "Community Events",
      description: "Join localized cleanup initiatives, plantation drives, and safety awareness seminars.",
      iconName: "Calendar",
      status: "Active",
      badge: "4 Planned",
      color: "from-emerald-500 to-cyan-500",
      requiresAuth: true
    },
    {
      id: "polls",
      title: "Polls & Referendums",
      description: "Cast your vote on local budgeting proposals, infrastructure approvals, & park re-designs.",
      iconName: "Vote",
      status: "Active",
      badge: "Vote Now",
      color: "from-sky-500 to-blue-600",
      requiresAuth: true
    },
    {
      id: "alerts",
      title: "Emergency Alerts",
      description: "Immediate critical dispatches regarding grid failure, hazardous blockades, or water cuts.",
      iconName: "ShieldAlert",
      status: "Critical",
      badge: "High Priority",
      color: "from-red-500 to-orange-500",
      requiresAuth: true
    },
    {
      id: "news",
      title: "City News",
      description: "Localized broadcasts, GNews integrated feed, council decisions, & municipal updates.",
      iconName: "Newspaper",
      status: "Active",
      badge: "Live Feed",
      color: "from-pink-500 to-rose-500",
      requiresAuth: false
    },
    {
      id: "air-quality",
      title: "Air Quality Hub",
      description: "View PM2.5 parameters, dynamic telemetry filters, & localized meteorological advice.",
      iconName: "Wind",
      status: "Optimal",
      badge: "AQI 52",
      color: "from-emerald-400 to-teal-500",
      requiresAuth: false
    },
    {
      id: "settings",
      title: "Settings",
      description: "Manage security parameters, local ward assignments, & notification preferences.",
      iconName: "Settings",
      status: "Active",
      badge: "Preferences",
      color: "from-slate-600 to-neutral-700",
      requiresAuth: true
    },
    {
      id: "profile",
      title: "Resident Profile",
      description: "View verified civic credentials, total impact points, & list of authored complaints.",
      iconName: "User",
      status: "Active",
      badge: "Verified ID",
      color: "from-indigo-600 to-pink-500",
      requiresAuth: true
    }
  ];

  // Pin & Unpin Handlers
  const togglePin = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    if (pinnedIds.includes(id)) {
      setPinnedIds(pinnedIds.filter(item => item !== id));
    } else {
      setPinnedIds([...pinnedIds, id]);
    }
  };

  // Click Handler for navigation
  const handleFeatureClick = (feature: FeatureItem) => {
    // Check authentication
    if (feature.requiresAuth && !currentUser) {
      setPendingFeature(feature.title);
      setAuthWarningOpen(true);
      return;
    }

    // Register to recently used (max 4 unique items)
    const updatedRecent = [feature.id, ...recentlyUsedIds.filter(id => id !== feature.id)].slice(0, 4);
    setRecentlyUsedIds(updatedRecent);

    // Feature action routing
    if (feature.id === "air-quality") {
      setAqiModalOpen(true);
    } else if (feature.id === "news") {
      const newsEl = document.getElementById("city-news-section");
      if (newsEl) {
        newsEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    } else if (feature.id === "ai-assistant") {
      window.dispatchEvent(new CustomEvent("open-civicsync-ai-assistant"));
    } else if (feature.id === "settings" || feature.id === "profile") {
      window.dispatchEvent(new CustomEvent("open-profile-modal"));
    } else if (feature.id === "map") {
      setView("dashboard");
      setTimeout(() => {
        const mapEl = document.getElementById("dashboard-interactive-map");
        if (mapEl) mapEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 400);
    } else if (feature.id === "events") {
      window.dispatchEvent(new CustomEvent("set-connect-tab", { detail: { tab: "events" } }));
      setView("connect");
    } else if (feature.id === "polls") {
      window.dispatchEvent(new CustomEvent("set-connect-tab", { detail: { tab: "polls" } }));
      setView("connect");
    } else if (feature.id === "alerts") {
      window.dispatchEvent(new CustomEvent("set-connect-tab", { detail: { tab: "alerts" } }));
      setView("connect");
    } else {
      setView(feature.id as any);
    }
  };

  // Filter features based on search
  const filteredFeatures = featuresList.filter(feature =>
    feature.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    feature.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Divide into Pinned and Others
  const pinnedFeatures = featuresList.filter(f => pinnedIds.includes(f.id));
  const otherFeatures = filteredFeatures.filter(f => !pinnedIds.includes(f.id));
  const recentlyUsedFeatures = featuresList.filter(f => recentlyUsedIds.includes(f.id)).slice(0, 4);

  return (
    <div id="quick-access-hub-root" className="space-y-12">
      {/* Search and Section Header block */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 pb-6 border-b border-black/5 dark:border-white/10">
        <div className="text-left space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-purple-500/10 border border-purple-500/20 text-purple-700 dark:text-purple-300 rounded-full text-[10px] font-mono uppercase tracking-wider">
            Operational Hub
          </div>
          <h2 className="font-display text-3xl font-black text-slate-900 dark:text-white tracking-tight">
            Interactive Feature Command
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400">
            Unified dashboard console providing responsive high-fidelity routing into CivicSync modules.
          </p>
        </div>

        {/* Real-time search */}
        <div className="relative w-full md:w-80 group">
          <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400 dark:text-neutral-500 transition group-focus-within:text-purple-500">
            <Search className="w-4 h-4" />
          </span>
          <input
            type="text"
            placeholder="Search features instantly..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-100/80 dark:bg-[#120b24]/40 backdrop-blur-md border border-black/5 dark:border-white/10 rounded-2xl pl-10 pr-4 py-3 text-xs text-slate-800 dark:text-white outline-none focus:ring-2 focus:ring-purple-500/40 focus:border-purple-500 transition shadow-sm"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery("")} 
              className="absolute inset-y-0 right-3 flex items-center text-slate-400 hover:text-slate-600 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Recently Used Tray */}
      {recentlyUsedFeatures.length > 0 && !searchQuery && (
        <motion.div 
          className="bg-slate-50/50 dark:bg-[#070512]/30 border border-black/5 dark:border-white/5 rounded-3xl p-5 text-left"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
        >
          <div className="flex items-center gap-2 mb-4">
            <Clock className="w-4 h-4 text-purple-500" />
            <span className="text-[10px] font-extrabold uppercase tracking-widest font-mono text-slate-500 dark:text-neutral-400">
              Recently Visited
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {recentlyUsedFeatures.map(feat => {
              const Icon = IconMap[feat.iconName] || BarChart3;
              return (
                <button
                  key={`recent-${feat.id}`}
                  onClick={() => handleFeatureClick(feat)}
                  className="inline-flex items-center gap-2.5 px-4 py-2 bg-white dark:bg-white/5 border border-black/5 dark:border-white/10 hover:border-purple-500/40 dark:hover:border-purple-500/40 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-300 hover:text-purple-600 dark:hover:text-purple-400 transition cursor-pointer shadow-sm"
                >
                  <span className={`p-1 rounded-md bg-gradient-to-tr ${feat.color} text-white`}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                  {feat.title}
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Pinned shortcuts tray */}
      {pinnedFeatures.length > 0 && !searchQuery && (
        <div className="text-left space-y-4">
          <div className="flex items-center gap-2">
            <Star className="w-4 h-4 text-amber-500 fill-amber-500" />
            <span className="text-[10px] font-extrabold uppercase tracking-widest font-mono text-slate-500 dark:text-neutral-400">
              Pinned Favorites
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            <AnimatePresence>
              {pinnedFeatures.map((feat) => {
                const Icon = IconMap[feat.iconName] || BarChart3;
                return (
                  <motion.div
                    key={`pinned-${feat.id}`}
                    layoutId={`feat-card-${feat.id}`}
                    onClick={() => handleFeatureClick(feat)}
                    className="group relative cursor-pointer rounded-2xl border border-black/10 dark:border-white/10 bg-white/70 dark:bg-[#120b24]/40 backdrop-blur-xl p-6 text-left hover:border-purple-500/30 dark:hover:border-purple-400/30 transition-all duration-300 shadow-md dark:shadow-none hover:shadow-xl hover:shadow-purple-500/5 hover:-translate-y-1.5"
                    whileTap={{ scale: 0.98 }}
                  >
                    {/* Glowing effect inside card */}
                    <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-purple-500/0 via-purple-500/0 to-purple-500/[0.03] group-hover:to-purple-500/[0.08] transition duration-300 pointer-events-none" />

                    <div className="flex justify-between items-start mb-4">
                      {/* Gradient icon */}
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${feat.color} p-0.5 flex items-center justify-center shadow-md shadow-black/5`}>
                        <div className="w-full h-full bg-white dark:bg-[#070512] rounded-[9px] flex items-center justify-center">
                          <Icon className={`w-5.5 h-5.5 text-slate-800 dark:text-white`} />
                        </div>
                      </div>

                      {/* Favorite star */}
                      <button
                        onClick={(e) => togglePin(e, feat.id)}
                        className="p-1 rounded-lg text-amber-500 hover:bg-slate-100 dark:hover:bg-white/5 transition"
                        title="Unpin shortcut"
                      >
                        <Star className="w-4 h-4 fill-amber-500" />
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-bold text-sm text-slate-800 dark:text-white leading-tight group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">
                          {feat.title}
                        </h3>
                        {feat.requiresAuth && !currentUser && (
                          <span className="text-[9px] text-slate-400 dark:text-neutral-500">🔒</span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                        {feat.description}
                      </p>
                    </div>

                    {/* Footer badge */}
                    <div className="mt-4 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-[9px] font-bold font-mono px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 text-slate-600 dark:text-neutral-400 border border-black/5 dark:border-white/5 uppercase">
                        {feat.badge}
                      </span>
                      <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-500 group-hover:translate-x-1 transition duration-200" />
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Grid container with remaining / unfiltered items */}
      <div className="text-left space-y-4">
        {pinnedFeatures.length > 0 && !searchQuery && (
          <span className="text-[10px] font-extrabold uppercase tracking-widest font-mono text-slate-500 dark:text-neutral-400 block">
            More Services
          </span>
        )}

        {filteredFeatures.length === 0 ? (
          <div className="p-12 text-center bg-slate-50 dark:bg-[#070512]/20 border border-dashed border-black/10 dark:border-white/10 rounded-3xl space-y-3">
            <Wind className="w-10 h-10 text-slate-400 mx-auto animate-pulse" />
            <h3 className="font-bold text-sm text-slate-700 dark:text-white">No feature matching your query</h3>
            <p className="text-xs text-slate-400">Try searching for keywords like "events", "market", "map", or "dashboard"</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {otherFeatures.map((feat) => {
              const Icon = IconMap[feat.iconName] || BarChart3;
              const isPinned = pinnedIds.includes(feat.id);
              return (
                <motion.div
                  key={feat.id}
                  layoutId={`feat-card-${feat.id}`}
                  onClick={() => handleFeatureClick(feat)}
                  className="group relative cursor-pointer rounded-2xl border border-black/5 dark:border-white/10 bg-white/50 dark:bg-[#120b24]/20 backdrop-blur-xl p-6 text-left hover:border-purple-500/30 dark:hover:border-purple-400/30 transition-all duration-300 shadow-sm hover:shadow-xl hover:shadow-purple-500/5 hover:-translate-y-1.5"
                  whileTap={{ scale: 0.98 }}
                >
                  {/* Card glow effect */}
                  <div className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-purple-500/0 via-purple-500/0 to-purple-500/[0.01] group-hover:to-purple-500/[0.05] transition duration-300 pointer-events-none" />

                  <div className="flex justify-between items-start mb-4">
                    {/* Icon container with background */}
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-tr ${feat.color} p-0.5 flex items-center justify-center shadow-sm`}>
                      <div className="w-full h-full bg-white dark:bg-[#070512] rounded-[9px] flex items-center justify-center">
                        <Icon className={`w-5.5 h-5.5 text-slate-800 dark:text-white`} />
                      </div>
                    </div>

                    {/* Favorite Star */}
                    <button
                      onClick={(e) => togglePin(e, feat.id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-amber-500 hover:bg-slate-100 dark:hover:bg-white/5 transition"
                      title={isPinned ? "Unpin feature" : "Pin as favorite"}
                    >
                      <Star className={`w-4 h-4 ${isPinned ? "fill-amber-500 text-amber-500" : "text-slate-400 hover:text-amber-500"}`} />
                    </button>
                  </div>

                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-sm text-slate-800 dark:text-white leading-tight group-hover:text-purple-600 dark:group-hover:text-purple-400 transition">
                        {feat.title}
                      </h3>
                      {feat.requiresAuth && !currentUser && (
                        <span className="text-[9px] text-slate-400 dark:text-neutral-500" title="Resident login required">🔒</span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 dark:text-neutral-400 line-clamp-2 leading-relaxed">
                      {feat.description}
                    </p>
                  </div>

                  {/* Badge & arrow row */}
                  <div className="mt-4 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1 text-[9px] font-bold font-mono px-2 py-0.5 rounded bg-black/5 dark:bg-white/5 text-slate-600 dark:text-neutral-400 border border-black/5 dark:border-white/5 uppercase">
                      {feat.badge}
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 text-slate-400 group-hover:text-purple-500 group-hover:translate-x-1 transition duration-200" />
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      {/* AIR QUALITY INTERACTIVE MODAL */}
      <AnimatePresence>
        {aqiModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAqiModalOpen(false)}
            />

            <motion.div 
              className="relative w-full max-w-xl bg-white dark:bg-[#080516] border border-emerald-500/20 rounded-[2.5rem] p-6 sm:p-8 shadow-2xl overflow-hidden text-left space-y-6"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 350 }}
            >
              {/* Background abstract ambient aura */}
              <div className="absolute -top-32 -right-32 w-64 h-64 bg-emerald-500/10 dark:bg-emerald-500/5 blur-3xl rounded-full pointer-events-none" />

              <div className="flex justify-between items-start">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-emerald-600 dark:text-emerald-400">
                    <Wind className="w-4 h-4 animate-pulse" />
                    <span className="text-[10px] font-extrabold uppercase tracking-widest font-mono">Bandra West Station</span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight">
                    Microclimate Telemetry
                  </h3>
                </div>
                <button
                  onClick={() => setAqiModalOpen(false)}
                  className="p-2 rounded-full hover:bg-slate-100 dark:hover:bg-white/5 text-slate-400 hover:text-slate-600 dark:hover:text-white transition"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Main Gauge Row */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-slate-50 dark:bg-black/20 p-5 rounded-3xl border border-black/5 dark:border-white/5">
                <div className="flex flex-col items-center justify-center text-center p-4 relative">
                  {/* Gauge SVG Simulation */}
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="50" stroke="#10b981" strokeWidth="6" fill="transparent" opacity="0.15" />
                    <circle 
                      cx="64" 
                      cy="64" 
                      r="50" 
                      stroke="#10b981" 
                      strokeWidth="8" 
                      fill="transparent" 
                      strokeDasharray={314}
                      strokeDashoffset={314 - (314 * 52) / 150} // simulation 52 AQI
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute flex flex-col items-center justify-center">
                    <span className="text-3xl font-black text-slate-800 dark:text-white tracking-tighter">52</span>
                    <span className="text-[10px] font-bold font-mono uppercase text-emerald-500 leading-none">Optimal</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <span className="text-[10px] text-slate-500 dark:text-neutral-400 font-bold uppercase tracking-wider block mb-1">
                      Localized Pollutants (PM2.5 / PM10)
                    </span>
                    <div className="space-y-2 font-mono">
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-600 dark:text-neutral-400">PM2.5 Conc.</span>
                        <span className="font-bold text-slate-800 dark:text-white">12.4 µg/m³ <span className="text-emerald-500 font-normal">(Safe)</span></span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-600 dark:text-neutral-400">PM10 Conc.</span>
                        <span className="font-bold text-slate-800 dark:text-white">41.0 µg/m³ <span className="text-emerald-500 font-normal">(Safe)</span></span>
                      </div>
                      <div className="flex justify-between items-center text-xs">
                        <span className="text-slate-600 dark:text-neutral-400">Ozone (O3)</span>
                        <span className="font-bold text-slate-800 dark:text-white">0.02 ppm <span className="text-emerald-500 font-normal">(Low)</span></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Dynamic meteorological advice */}
              <div className="space-y-4 text-xs">
                <div className="flex gap-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-800 dark:text-emerald-300 p-4 rounded-2xl">
                  <Activity className="w-5 h-5 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold uppercase tracking-wider text-[10px] block leading-none">Environmental Advisory</span>
                    <p className="leading-relaxed">
                      Air quality is satisfactory, and air pollution poses little or no risk in Bandra West ward. Ventilation is optimal; perfect day for outdoor physical activities and park visits.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-slate-50 dark:bg-[#120b24]/40 border border-black/5 dark:border-white/5 rounded-xl">
                    <span className="block text-[9px] font-bold text-slate-400 font-mono uppercase">Humidity</span>
                    <span className="text-sm font-extrabold text-slate-800 dark:text-white">68%</span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-[#120b24]/40 border border-black/5 dark:border-white/5 rounded-xl">
                    <span className="block text-[9px] font-bold text-slate-400 font-mono uppercase">Wind Velocity</span>
                    <span className="text-sm font-extrabold text-slate-800 dark:text-white">14 km/h</span>
                  </div>
                  <div className="p-3 bg-slate-50 dark:bg-[#120b24]/40 border border-black/5 dark:border-white/5 rounded-xl">
                    <span className="block text-[9px] font-bold text-slate-400 font-mono uppercase">Barometer</span>
                    <span className="text-sm font-extrabold text-slate-800 dark:text-white">1012 hPa</span>
                  </div>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-black/5 dark:border-white/10">
                <button
                  onClick={() => setAqiModalOpen(false)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-white font-bold text-xs px-6 py-3 rounded-xl transition shadow-lg shadow-emerald-500/20 cursor-pointer"
                >
                  Dismiss Telemetry
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* AUTHENTICATION LOCK DIALOG */}
      <AnimatePresence>
        {authWarningOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              className="absolute inset-0 bg-slate-900/60 backdrop-blur-md"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setAuthWarningOpen(false)}
            />

            <motion.div 
              className="relative w-full max-w-md bg-white dark:bg-[#080516] border border-purple-500/20 rounded-[2rem] p-6 sm:p-8 shadow-2xl text-center space-y-6"
              initial={{ scale: 0.9, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 20 }}
            >
              <div className="w-16 h-16 bg-purple-500/10 dark:bg-purple-500/10 border border-purple-500/20 rounded-full flex items-center justify-center mx-auto text-purple-600 dark:text-purple-400">
                <AlertCircle className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">
                  Resident Verification Required
                </h3>
                <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-sm mx-auto leading-relaxed">
                  The feature <strong>"{pendingFeature}"</strong> is reserved exclusively for verified local ward residents. Please sign in or initialize credentials.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 pt-4">
                <button
                  onClick={() => setAuthWarningOpen(false)}
                  className="flex-1 border border-black/10 dark:border-white/10 hover:bg-slate-50 dark:hover:bg-white/5 text-slate-600 dark:text-neutral-300 font-bold text-xs py-3 rounded-xl transition cursor-pointer"
                >
                  Close Window
                </button>
                <button
                  onClick={() => {
                    setAuthWarningOpen(false);
                    setView("login");
                    setTimeout(() => {
                      const portalSection = document.getElementById("portal-login-section");
                      if (portalSection) portalSection.scrollIntoView({ behavior: "smooth" });
                    }, 100);
                  }}
                  className="flex-1 bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs py-3 rounded-xl transition shadow-lg shadow-purple-500/20 cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Access Resident Portal
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
