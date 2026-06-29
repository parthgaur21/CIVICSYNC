import React, { useState, useEffect, useRef } from "react";
import { motion, useMotionValue, useSpring, useTransform } from "motion/react";
import { 
  AlertTriangle, 
  ShieldCheck, 
  LayoutDashboard, 
  ArrowRight, 
  BarChart3, 
  Sparkles, 
  Camera, 
  LineChart, 
  ShieldAlert, 
  ChevronRight, 
  Globe, 
  Network,
  Activity,
  Award,
  Flame,
  CheckCircle2,
  TrendingUp,
  Cpu
} from "lucide-react";
import { IssueReport, ResidentUser } from "../types";
import LoginPage from "./LoginPage";
import Tilt from "./Tilt";

interface LandingPageProps {
  reports: IssueReport[];
  setView: (view: "landing" | "report" | "feed" | "dashboard" | "login") => void;
  currentUser: ResidentUser | null;
  onLogin: (user: ResidentUser) => void;
}

export default function LandingPage({ reports, setView, currentUser, onLogin }: LandingPageProps) {
  // Compute high-level aggregate stats (reactive to actual firestore reports)
  const totalCount = reports.length;
  const resolvedCount = reports.filter((r) => r.status === "Resolved").length;
  const inProgressCount = reports.filter((r) => r.status === "In Progress" || r.status === "Scheduled").length;
  const criticalCount = reports.filter((r) => r.severity === "Critical" || r.severity === "High").length;

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      window.scrollTo({
        top: el.getBoundingClientRect().top + window.scrollY - 80,
        behavior: "smooth"
      });
    }
  };

  const specIncidents = [
    {
      id: "inc-4822",
      title: "Main St Sewer Collapse",
      description: "Structural failure detected near public transit hub. AI estimates 2.4k affected commuters.",
      imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600",
      category: "Infrastructure",
      severity: "Critical",
      timeAgo: "2m ago",
      author: "Sarah J."
    },
    {
      id: "inc-4910",
      title: "Park District Blackout",
      description: "Multiple streetlights offline on Oak Ave. Community safety alert triggered via SmartSync.",
      imageUrl: "https://images.unsplash.com/photo-1509114397022-ed747cca3f65?auto=format&fit=crop&q=80&w=600",
      category: "Public Safety",
      severity: "Medium",
      timeAgo: "14m ago",
      author: "Marcus T."
    },
    {
      id: "inc-5001",
      title: "Surface Degradation",
      description: "Minor pothole formation on 5th St. Added to next maintenance cycle (Trust Score: 0.98).",
      imageUrl: "https://images.unsplash.com/photo-1515162305285-0293e4767cc2?auto=format&fit=crop&q=80&w=600",
      category: "Road Quality",
      severity: "Low",
      timeAgo: "45m ago",
      author: "Anonymous"
    }
  ];

  return (
    <div id="landing-container" className="space-y-32 py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 font-sans">
      
      {/* Hero Section with Interactive Mouse Parallax */}
      {(() => {
        const heroRef = useRef<HTMLDivElement>(null);
        const rawX = useMotionValue(0);
        const rawY = useMotionValue(0);
        const parallaxX = useSpring(rawX, { damping: 40, stiffness: 100 });
        const parallaxY = useSpring(rawY, { damping: 40, stiffness: 100 });

        // Slow reverse parallax for depth layers
        const reverseX = useSpring(useTransform(rawX, (v) => -v * 1.5), { damping: 40, stiffness: 100 });
        const reverseY = useSpring(useTransform(rawY, (v) => -v * 1.5), { damping: 40, stiffness: 100 });

        const handleHeroMouseMove = (e: React.MouseEvent) => {
          if (!heroRef.current) return;
          const rect = heroRef.current.getBoundingClientRect();
          const x = (e.clientX - rect.left) / rect.width - 0.5;
          const y = (e.clientY - rect.top) / rect.height - 0.5;
          rawX.set(x * 30); // 30px max shift
          rawY.set(y * 30);
        };

        const handleHeroMouseLeave = () => {
          rawX.set(0);
          rawY.set(0);
        };

        // Static orbs & drift settings for animated AI particles
        const particles = [
          { size: 4, top: "15%", left: "10%", color: "bg-emerald-400 dark:bg-purple-400", duration: 6 },
          { size: 6, top: "25%", left: "80%", color: "bg-blue-400 dark:bg-cyan-400", duration: 8 },
          { size: 5, top: "75%", left: "20%", color: "bg-teal-400 dark:bg-indigo-400", duration: 7 },
          { size: 3, top: "60%", left: "70%", color: "bg-sky-400 dark:bg-pink-400", duration: 9 },
          { size: 7, top: "45%", left: "45%", color: "bg-emerald-300 dark:bg-purple-300", duration: 11 },
          { size: 5, top: "85%", left: "85%", color: "bg-blue-300 dark:bg-cyan-300", duration: 7.5 },
        ];

        return (
          <section 
            id="hero-section" 
            ref={heroRef}
            onMouseMove={handleHeroMouseMove}
            onMouseLeave={handleHeroMouseLeave}
            className="relative min-h-[640px] flex items-center overflow-hidden pt-8 rounded-3xl"
          >
            {/* Parallax Layer 1: Drifting Animated Gradient Orbs & Glowing Blobs */}
            <motion.div 
              style={{ x: reverseX, y: reverseY }} 
              className="absolute inset-0 pointer-events-none -z-10"
            >
              <div className="absolute top-[10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-gradient-to-tr from-emerald-500/15 to-teal-500/15 dark:from-purple-500/10 dark:to-indigo-500/10 blur-[120px] dark:mix-blend-screen animate-pulse" />
              <div className="absolute bottom-[10%] right-[-10%] w-[550px] h-[550px] rounded-full bg-gradient-to-br from-blue-500/10 to-cyan-500/10 dark:from-cyan-500/10 dark:to-blue-500/10 blur-[130px] dark:mix-blend-screen" />
              <div className="absolute top-[40%] left-[40%] w-[350px] h-[350px] rounded-full bg-emerald-500/5 dark:bg-pink-500/5 blur-[100px] pointer-events-none" />
            </motion.div>

            {/* Parallax Layer 2: Animated Drifting AI Particles */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
              {particles.map((p, idx) => (
                <motion.div
                  key={idx}
                  className={`absolute rounded-full ${p.color} opacity-40 shadow-[0_0_10px_rgba(255,255,255,0.2)]`}
                  style={{
                    width: p.size,
                    height: p.size,
                    top: p.top,
                    left: p.left,
                  }}
                  animate={{
                    y: [0, -30, 0],
                    x: [0, 15, 0],
                    opacity: [0.3, 0.7, 0.3],
                  }}
                  transition={{
                    duration: p.duration,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                />
              ))}
            </div>

            <div className="grid lg:grid-cols-12 gap-16 items-center relative z-10 w-full">
              
              {/* Left Text Column with subtle entrance */}
              <motion.div 
                className="lg:col-span-7 space-y-8 text-left"
                initial={{ opacity: 0, x: -30 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
              >
                <motion.div 
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 dark:bg-purple-500/10 dark:border-purple-500/20 text-emerald-700 dark:text-purple-300 font-mono text-xs tracking-wider uppercase backdrop-blur-md"
                  whileHover={{ scale: 1.02 }}
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-500 dark:text-purple-400 animate-pulse" />
                  {currentUser ? `Portal Synced • ${currentUser.name}` : "Next-Gen AI Civil Infrastructure"}
                </motion.div>

                <h1 className="font-display text-5xl sm:text-6xl md:text-7xl font-bold tracking-tight text-slate-900 dark:text-white leading-[1.05]">
                  Empowering Cities Through <br />
                  <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-500 dark:from-emerald-400 dark:via-teal-300 dark:to-blue-400 bg-clip-text text-transparent drop-shadow-sm font-black animate-gradient">
                    Smart Governance
                  </span>
                </h1>

                <p className="font-sans text-base sm:text-lg text-slate-600 dark:text-neutral-400 max-w-xl leading-relaxed">
                  Synthesizing advanced AI-driven classification, automated budget prediction, and precision GIS mappings to bridge the gap between active citizens and immediate municipal response.
                </p>

                <div className="flex flex-wrap gap-4 pt-4">
                  {currentUser ? (
                    <>
                      <motion.button
                        id="hero-report-btn"
                        onClick={() => setView("report")}
                        className="relative group overflow-hidden bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 dark:from-purple-600 dark:to-indigo-600 dark:hover:from-purple-500 dark:hover:to-indigo-500 text-white font-bold text-sm px-8 py-4 rounded-xl transition duration-300 shadow-lg hover:shadow-emerald-500/20 dark:shadow-purple-900/30 hover:shadow-2xl hover:-translate-y-0.5 cursor-pointer flex items-center gap-2.5"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                        <AlertTriangle className="w-4.5 h-4.5 text-emerald-100 dark:text-purple-200" />
                        File Incident Report
                      </motion.button>

                      <motion.button
                        id="hero-map-btn"
                        onClick={() => setView("feed")}
                        className="glass-panel text-slate-800 dark:text-white hover:border-emerald-500/30 hover:shadow-md font-semibold text-sm px-8 py-4 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition duration-300 cursor-pointer flex items-center gap-2.5"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <LayoutDashboard className="w-4.5 h-4.5 text-emerald-500 dark:text-cyan-400" />
                        Explore Live Map
                      </motion.button>
                    </>
                  ) : (
                    <>
                      <motion.button
                        id="hero-join-btn"
                        onClick={() => scrollToSection("portal-login-section")}
                        className="relative group overflow-hidden bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 dark:from-purple-600 dark:to-indigo-600 dark:hover:from-purple-500 dark:hover:to-indigo-500 text-white font-bold text-sm px-8 py-4 rounded-xl transition duration-300 shadow-lg hover:shadow-emerald-500/20 dark:shadow-purple-900/30 hover:shadow-2xl hover:-translate-y-0.5 cursor-pointer flex items-center gap-2.5"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-transparent via-white/10 to-transparent -translate-x-full group-hover:animate-[shimmer_1.5s_infinite]" />
                        <ShieldCheck className="w-4.5 h-4.5 text-emerald-100 dark:text-purple-200" />
                        Access Resident Portal
                        <ArrowRight className="w-4 h-4 ml-1 transition-transform group-hover:translate-x-1" />
                      </motion.button>

                      <motion.button
                        id="hero-stats-btn"
                        onClick={() => scrollToSection("stats-ribbon")}
                        className="glass-panel text-slate-800 dark:text-white hover:border-emerald-500/30 hover:shadow-md font-semibold text-sm px-8 py-4 rounded-xl hover:bg-slate-100 dark:hover:bg-white/10 transition duration-300 cursor-pointer flex items-center gap-2.5"
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        <BarChart3 className="w-4.5 h-4.5 text-emerald-500 dark:text-cyan-400" />
                        Platform Diagnostics
                      </motion.button>
                    </>
                  )}
                </div>
              </motion.div>

              {/* Right Column: 3D Tilt Wrapper + 3D Parallax floating widget */}
              <motion.div 
                className="lg:col-span-5 relative"
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8, delay: 0.2, ease: [0.16, 1, 0.3, 1] }}
                style={{ x: parallaxX, y: parallaxY }}
              >
                {/* Floating CivicSync Logo (Drifting slightly slower in 3D Space) */}
                <motion.div 
                  className="absolute -top-12 -left-12 z-30 w-24 h-24 rounded-2xl bg-white/90 dark:bg-[#09061c]/80 border border-black/10 dark:border-white/10 p-3 shadow-2xl flex items-center justify-center backdrop-blur-md cursor-pointer select-none pointer-events-auto"
                  animate={{
                    y: [-6, 6, -6],
                  }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                  style={{
                    transform: "translateZ(40px)",
                  }}
                >
                  <svg className="w-full h-full" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <defs>
                      <linearGradient id="logo-gr" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#a855f7" />
                        <stop offset="50%" stopColor="#6366f1" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                      <linearGradient id="logo-ac-gr" x1="0%" y1="100%" x2="100%" y2="0%">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#ec4899" />
                      </linearGradient>
                    </defs>
                    <circle cx="16" cy="16" r="14" stroke="url(#logo-gr)" strokeWidth="1.5" strokeDasharray="5 3" className="animate-spin" style={{ animationDuration: '20s', transformOrigin: 'center' }} opacity="0.8" />
                    <path d="M16 5.5C12.4 5.5 9.5 8.4 9.5 12C9.5 16.5 16 23.5 16 23.5S22.5 16.5 22.5 12C22.5 8.4 19.6 5.5 16 5.5Z" fill="url(#logo-gr)" fillOpacity="0.2" stroke="url(#logo-gr)" strokeWidth="2" />
                    <circle cx="16" cy="12" r="3" fill="url(#logo-ac-gr)" />
                  </svg>
                </motion.div>

                {/* Main Glass Widget wrapped in Tilt (strictly max 8 degree bounds) */}
                <Tilt maxTilt={8} className="rounded-[2rem]">
                  <div className="glass-panel p-8 rounded-[2rem] border border-black/10 dark:border-white/10 shadow-3xl relative overflow-hidden bg-gradient-to-b from-white/[0.04] to-transparent">
                    <div className="flex items-center justify-between mb-8 relative z-10">
                      <div className="space-y-1">
                        <span className="text-[10px] font-bold text-cyan-600 dark:text-cyan-400 uppercase tracking-widest block font-mono">Statistical Engine</span>
                        <h3 className="font-display text-xl text-slate-900 dark:text-white font-bold">Regional Security Index</h3>
                      </div>
                      <span className="font-semibold text-[10px] text-cyan-600 dark:text-cyan-400 px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full font-mono flex items-center gap-1">
                        <Activity className="w-3 h-3 animate-pulse text-cyan-400" />
                        Realtime Feed
                      </span>
                    </div>

                    {/* Elegant Interactive Bar Graph Visualizer */}
                    <div className="h-52 flex items-end justify-between gap-3 px-2 relative z-10 pt-4">
                      {[
                        { label: "BAN", height: "60%", value: "60%", active: false },
                        { label: "KOR", height: "85%", value: "85%", active: true },
                        { label: "CON", height: "45%", value: "45%", active: false },
                        { label: "SHI", height: "70%", value: "70%", active: false },
                        { label: "HYD", height: "95%", value: "95%", active: true },
                        { label: "AVG", height: "65%", value: "65%", active: false },
                        { label: "NET", height: "80%", value: "80%", active: true },
                      ].map((bar, idx) => (
                        <div key={idx} className="flex-1 flex flex-col items-center h-full justify-end group cursor-pointer">
                          <motion.div 
                            className={`w-full rounded-t-lg relative transition-all duration-300 ${
                              bar.active 
                                ? "bg-gradient-to-t from-emerald-500 to-teal-500 dark:from-purple-600 dark:to-indigo-500 group-hover:from-emerald-400 group-hover:to-teal-400 dark:group-hover:from-purple-500 dark:group-hover:to-indigo-400 shadow-lg shadow-emerald-500/10 dark:shadow-purple-500/10"
                                : "bg-slate-200 dark:bg-white/10 hover:bg-slate-300 dark:hover:bg-white/20"
                            }`}
                            style={{ height: bar.height }}
                            whileHover={{ scaleY: 1.05 }}
                          >
                            <span className="absolute -top-7 left-1/2 -translate-x-1/2 text-[9px] font-bold text-neutral-400 font-mono scale-90 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                              {bar.value}
                            </span>
                          </motion.div>
                          <span className={`text-[10px] font-mono mt-2 scale-90 ${bar.active ? "text-emerald-600 dark:text-purple-300 font-semibold" : "text-slate-500 dark:text-neutral-500"}`}>
                            {bar.label}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Key diagnostics indicators underneath */}
                    <div className="mt-8 pt-6 border-t border-black/5 dark:border-white/5 grid grid-cols-2 gap-4 relative z-10 text-left">
                      <div>
                        <div className="text-slate-500 dark:text-neutral-400 text-[10px] font-medium tracking-wider uppercase mb-1 font-mono">Civic Impact Factor</div>
                        <div className="text-2xl font-bold text-purple-600 dark:text-purple-400 font-display flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-purple-500 dark:text-purple-400" />
                          84.2
                        </div>
                      </div>
                      <div>
                        <div className="text-slate-500 dark:text-neutral-400 text-[10px] font-medium tracking-wider uppercase mb-1 font-mono">Optimization Rate</div>
                        <div className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 font-display flex items-center gap-1.5">
                          <Cpu className="w-4 h-4 text-cyan-500 dark:text-cyan-400" />
                          +12%
                        </div>
                      </div>
                    </div>
                  </div>
                </Tilt>
              </motion.div>
            </div>
          </section>
        );
      })()}


      {/* Impact Dashboard Stats */}
      <section id="stats-ribbon" className="py-4">
        <motion.div 
          className="glass-panel p-8 md:p-12 rounded-[2rem] border border-black/5 dark:border-white/10 shadow-xl relative overflow-hidden bg-gradient-to-tr from-emerald-50/10 to-transparent dark:from-white/[0.02] dark:to-transparent"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.6 }}
        >
          <div className="grid lg:grid-cols-12 gap-8 items-center text-left">
            <div className="lg:col-span-4 border-r-0 lg:border-r border-black/10 dark:border-white/15 pr-0 lg:pr-8 space-y-2">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-purple-300 rounded-full text-[10px] font-mono uppercase tracking-wider">
                Telemetry
              </div>
              <h2 className="font-display text-2xl font-bold text-slate-900 dark:text-white tracking-tight">Real-Time Metrics</h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400 leading-relaxed">
                Algorithmic tracking of urban assets. Transparency feeds immediate municipal accountability.
              </p>
            </div>

            <div className="lg:col-span-8 grid grid-cols-2 md:grid-cols-3 gap-8 pl-0 lg:pl-6">
              <div>
                <div className="text-4xl md:text-5xl font-bold text-emerald-600 dark:text-purple-400 font-display tracking-tight mb-1">
                  {totalCount + 12410 >= 1000 ? `${((totalCount + 12410) / 1000).toFixed(1)}k` : totalCount + 12410}
                </div>
                <div className="font-semibold text-[10px] text-slate-500 dark:text-neutral-500 uppercase tracking-widest font-mono">
                  Resolved Tickets
                </div>
              </div>

              <div>
                <div className="text-4xl md:text-5xl font-bold text-blue-600 dark:text-cyan-400 font-display tracking-tight mb-1">
                  89%
                </div>
                <div className="font-semibold text-[10px] text-slate-500 dark:text-neutral-500 uppercase tracking-widest font-mono">
                  Trust Index Rating
                </div>
              </div>

              <div className="col-span-2 md:col-span-1">
                <div className="text-4xl md:text-5xl font-bold text-rose-600 dark:text-rose-400 font-display tracking-tight mb-1">
                  4.2h
                </div>
                <div className="font-semibold text-[10px] text-slate-500 dark:text-neutral-500 uppercase tracking-widest font-mono">
                  Average Response
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Precision Reporting Flow */}
      <section id="how-it-works" className="space-y-16">
        <div className="text-center space-y-4">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-700 dark:text-indigo-300 rounded-full text-[10px] font-mono uppercase tracking-wider">
            Operational Blueprint
          </div>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-slate-900 dark:text-white tracking-tight">Precision Pipeline</h2>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400 max-w-2xl mx-auto leading-relaxed">
            The standard pipeline of an incident report from user upload to verified civic execution.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-8 text-left">
          {[
            {
              step: "1. Capture",
              desc: "Deep visual georeferencing engines parse real coordinates, image integrity hashes, and metadata accurately.",
              icon: Camera,
              color: "text-purple-400",
              border: "hover:border-purple-500/30",
              bg: "bg-purple-500/5",
              glow: "shadow-purple-500/5"
            },
            {
              step: "2. Classify",
              desc: "Incidents are run against municipal models to extract severity, budget range predictions, and ward queues.",
              icon: LineChart,
              color: "text-cyan-400",
              border: "hover:border-cyan-500/30",
              bg: "bg-cyan-500/5",
              glow: "shadow-cyan-500/5"
            },
            {
              step: "3. Resolve",
              desc: "Automatic citizen rewards and verified after-photos complete the bidirectional feedback loop.",
              icon: ShieldCheck,
              color: "text-emerald-400",
              border: "hover:border-emerald-500/30",
              bg: "bg-emerald-500/5",
              glow: "shadow-emerald-500/5"
            }
          ].map((item, idx) => (
            <Tilt key={idx} maxTilt={8} className="h-full rounded-2xl">
              <motion.div 
                className={`glass-panel p-8 rounded-2xl border border-black/5 dark:border-white/5 space-y-6 transition-all duration-400 shadow-xl ${item.border} hover:bg-white/[0.02] h-full`}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, delay: idx * 0.15 }}
              >
                <div className={`w-14 h-14 ${item.bg} border border-black/10 dark:border-white/10 rounded-xl flex items-center justify-center ${item.color} shadow-lg ${item.glow}`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">{item.step}</h3>
                  <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </motion.div>
            </Tilt>
          ))}
        </div>
      </section>

      {/* Live Incident Feed (Horizontal Scroll) */}
      <section id="live-feed-section" className="space-y-10">
        <div className="flex items-end justify-between border-b border-black/5 dark:border-white/5 pb-4">
          <div className="text-left space-y-2">
            <div className="inline-flex items-center gap-1 bg-rose-500/10 border border-rose-500/25 px-2.5 py-1 rounded-full text-rose-700 dark:text-rose-400 text-[9px] font-mono uppercase tracking-wider font-bold">
              Live Monitoring
            </div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white tracking-tight">Active Dispatches</h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400">Physical incident logs currently indexed in city databases.</p>
          </div>
          <motion.button 
            onClick={() => setView("feed")}
            className="text-emerald-600 hover:text-emerald-500 dark:text-purple-400 dark:hover:text-purple-300 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition hover:underline cursor-pointer font-mono"
            whileHover={{ x: 3 }}
          >
            Explore Interactive Board 
            <ChevronRight className="w-4 h-4" />
          </motion.button>
        </div>

        {/* Scrollable Container */}
        <div className="flex gap-6 overflow-x-auto pb-6 snap-x scroll-smooth hide-scrollbar">
          {specIncidents.map((inc, index) => {
            const isCritical = inc.severity === "Critical";
            const isMedium = inc.severity === "Medium";

            return (
              <Tilt key={inc.id} maxTilt={8} className="min-w-[280px] sm:min-w-[360px] snap-start rounded-2xl">
                <motion.div 
                  className="w-full glass-panel rounded-2xl overflow-hidden flex flex-col border border-black/5 dark:border-white/5 bg-gradient-to-b from-white/[0.02] to-transparent hover:border-black/15 dark:hover:border-white/15 h-full"
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: index * 0.1 }}
                >
                  {/* Photo Previews */}
                  <div className="h-44 w-full relative overflow-hidden bg-neutral-900">
                    <img 
                      src={inc.imageUrl} 
                      alt={inc.title} 
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                    />
                    
                    {/* Floating Severity Badges */}
                    <span className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[9px] font-mono font-bold text-white tracking-wider uppercase flex items-center gap-1.5 shadow-md ${
                      isCritical 
                        ? "bg-rose-500/90 backdrop-blur-md" 
                        : isMedium 
                          ? "bg-amber-500/90 backdrop-blur-md" 
                          : "bg-emerald-500/90 backdrop-blur-md"
                    }`}>
                      <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                      {isCritical ? "Critical" : isMedium ? "Medium" : "Minor"}
                    </span>
                  </div>

                  {/* Content Block */}
                  <div className="p-6 text-left flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between items-center text-[9px] text-slate-500 dark:text-neutral-500 font-mono">
                        <span>#{inc.id.toUpperCase()} • {inc.category}</span>
                        <span>{inc.timeAgo}</span>
                      </div>

                      <h4 className="font-display text-base font-bold text-slate-900 dark:text-white line-clamp-1">{inc.title}</h4>
                      <p className="text-xs text-slate-600 dark:text-neutral-400 leading-relaxed line-clamp-2">{inc.description}</p>
                    </div>

                    <div className="flex items-center gap-2 pt-3 border-t border-black/5 dark:border-white/5">
                      <div className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 dark:bg-purple-500/10 dark:border-purple-500/20 flex items-center justify-center font-bold text-[9px] text-emerald-700 dark:text-purple-300">
                        {inc.author.split(" ").map(n => n[0]).join("")}
                      </div>
                      <span className="text-[11px] font-medium text-slate-700 dark:text-neutral-300">Reported by {inc.author}</span>
                    </div>
                  </div>
                </motion.div>
              </Tilt>
            );
          })}
        </div>
      </section>

      {/* Final CTA Card */}
      <section id="cta-section" className="py-4">
        <motion.div 
          className="glass-panel p-12 md:p-16 rounded-[2.5rem] text-center border border-black/10 dark:border-white/10 relative overflow-hidden bg-gradient-to-b from-white/[0.02] to-transparent shadow-3xl"
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.05),transparent_65%)] pointer-events-none" />
          
          <div className="relative z-10 max-w-2xl mx-auto space-y-8">
            <h2 className="font-display text-4xl sm:text-5xl font-bold text-slate-900 dark:text-white leading-tight">
              Your City. Your Actions. <br />
              <span className="bg-gradient-to-r from-emerald-500 via-teal-500 to-blue-500 dark:from-emerald-400 dark:via-teal-300 dark:to-blue-400 bg-clip-text text-transparent">
                Sync Civic Progress.
              </span>
            </h2>

            <p className="text-xs sm:text-sm md:text-base text-slate-600 dark:text-neutral-400 max-w-lg mx-auto leading-relaxed">
              Join local ward coordinators, physical engineers, and municipal administrators collaborating to build more resilient, responsive urban spaces.
            </p>

            <div className="pt-4 space-y-4">
              <motion.button 
                onClick={() => {
                  if (currentUser) {
                    setView("report");
                  } else {
                    scrollToSection("portal-login-section");
                  }
                }}
                className="bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 dark:from-emerald-400 dark:to-teal-400 dark:hover:from-emerald-300 dark:hover:to-teal-300 text-white dark:text-slate-950 font-bold text-sm sm:text-base px-10 py-4 rounded-xl transition duration-300 shadow-xl shadow-emerald-500/15 dark:shadow-emerald-500/10 cursor-pointer"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
              >
                Join the Citizen Movement
              </motion.button>
              
              <p className="text-[10px] text-neutral-500 font-mono uppercase tracking-widest block">
                Free for residents. Open-Source API integrations.
              </p>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Dynamic Inline Resident Portal Authentication Block */}
      {!currentUser && (
        <section id="portal-login-section" className="glass-panel p-8 md:p-12 rounded-[2rem] border border-black/5 dark:border-emerald-500/10 shadow-2xl relative overflow-hidden bg-gradient-to-b from-white/[0.01] to-transparent">
          <div className="absolute -top-32 -left-32 w-72 h-72 bg-emerald-500/5 rounded-full blur-[120px] pointer-events-none" />
          <div className="absolute -bottom-32 -right-32 w-72 h-72 bg-blue-500/5 rounded-full blur-[120px] pointer-events-none" />
          
          <div className="text-center mb-8 space-y-3 relative z-10">
            <div className="inline-flex items-center gap-1.5 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full text-emerald-700 dark:text-emerald-300 text-[10px] font-mono uppercase tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 dark:text-emerald-400" />
              Resident Cryptographic Gateway
            </div>
            <h3 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white font-display">Access Civil Records</h3>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-neutral-400 max-w-lg mx-auto leading-relaxed">
              Log in to your neighborhood credentials, check active reward point indexes, or initialize a quick citizen session to start contributing.
            </p>
          </div>

          <div className="relative z-10 max-w-md mx-auto">
            <LoginPage onLogin={onLogin} setView={setView} />
          </div>
        </section>
      )}

      {/* Footer Section */}
      <footer className="pt-12 border-t border-black/5 dark:border-white/5 space-y-6 text-left">
        <div className="flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-1">
            <div className="text-base font-bold text-slate-900 dark:text-white tracking-tight font-display">Civic Sync</div>
            <div className="text-[11px] text-slate-400 dark:text-neutral-500 font-mono uppercase">
              Algorithmic Accountability Initiative • © 2026 Civic Sync
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-x-8 gap-y-2 text-xs text-slate-600 dark:text-neutral-400 font-medium">
            <a href="#" className="hover:text-purple-600 dark:hover:text-purple-400 transition underline underline-offset-4">Privacy Framework</a>
            <a href="#" className="hover:text-purple-600 dark:hover:text-purple-400 transition underline underline-offset-4">Terms of Access</a>
            <a href="#" className="hover:text-purple-600 dark:hover:text-purple-400 transition underline underline-offset-4">Endpoint Spec</a>
          </div>

          <div className="flex items-center gap-3">
            <a href="#" className="w-8 h-8 rounded-lg glass-panel flex items-center justify-center hover:text-cyan-400 transition text-neutral-400 hover:border-cyan-500/25">
              <Globe className="w-4 h-4" />
            </a>
            <a href="#" className="w-8 h-8 rounded-lg glass-panel flex items-center justify-center hover:text-purple-400 transition text-neutral-400 hover:border-purple-500/25">
              <Network className="w-4 h-4" />
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
