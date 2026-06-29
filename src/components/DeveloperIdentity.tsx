import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Github, Linkedin, ExternalLink, Code, Layers, Cpu, Database, Award, BookOpen, X, Terminal } from "lucide-react";

interface DeveloperIdentityProps {
  darkTheme?: boolean;
}

export function DeveloperFooter({ darkTheme = true }: DeveloperIdentityProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <>
      <div className="flex flex-col items-center justify-center gap-4 py-8 px-6 text-center select-none relative">
        {/* Decorative subtle gradient background line */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-24 h-[1px] bg-gradient-to-r from-transparent via-emerald-500/20 to-transparent dark:via-purple-500/30" />

        <div className="flex flex-col md:flex-row items-center justify-between gap-6 w-full max-w-7xl mx-auto text-neutral-500 dark:text-neutral-400 text-xs font-sans">
          {/* Copyright or Branding segment */}
          <div className="text-left space-y-1 w-full md:w-auto text-center md:text-left">
            <p className="font-semibold text-slate-800 dark:text-slate-300 font-display text-sm tracking-tight">
              CivicSync Governance Hub
            </p>
            <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono uppercase tracking-wider">
              Algorithmic Action Platform • © 2026 All Rights Reserved
            </p>
          </div>

          {/* Core Developer Identity Segment */}
          <div className="flex flex-col items-center gap-1.5 py-2 px-4 rounded-2xl bg-slate-50 dark:bg-slate-950/40 border border-black/5 dark:border-white/5 shadow-sm">
            <div className="flex items-center gap-1.5">
              <span className="text-slate-400 dark:text-neutral-500">Designed & Developed by</span>
              
              {/* Interactive Hoverable Name with Floating Tooltip */}
              <div 
                className="relative inline-block"
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
              >
                <button
                  onClick={() => setShowDialog(true)}
                  className="font-bold text-slate-800 dark:text-emerald-400 hover:text-emerald-500 dark:hover:text-purple-300 transition-colors duration-200 cursor-pointer underline decoration-emerald-500/30 hover:decoration-emerald-500 underline-offset-4"
                >
                  Parth Gaur
                </button>

                <AnimatePresence>
                  {isHovered && (
                    <motion.div
                      initial={{ opacity: 0, y: 10, scale: 0.95 }}
                      animate={{ opacity: 1, y: -4, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.95 }}
                      transition={{ duration: 0.15, ease: "easeOut" }}
                      className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-slate-950 dark:bg-white text-white dark:text-slate-950 text-[10px] font-semibold tracking-wide rounded-lg shadow-xl whitespace-nowrap z-50 pointer-events-none flex items-center gap-1 border border-white/10 dark:border-slate-200"
                    >
                      <Award className="w-3 h-3 text-emerald-400 dark:text-emerald-600" />
                      Creator of CivicSync
                      {/* Triangle Pointer */}
                      <span className="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-slate-950 dark:border-t-white" />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-medium tracking-wide">
                Software Developer
              </span>
              <span className="h-1 w-1 rounded-full bg-slate-300 dark:bg-neutral-700" />
              <span className="text-[10px] text-slate-400 dark:text-neutral-500 font-medium tracking-wide">
                AI Enthusiast
              </span>
            </div>
          </div>

          {/* Social and Dialogue Trigger Segment */}
          <div className="flex items-center gap-4 justify-center md:justify-end w-full md:w-auto">
            {/* About Dev button */}
            <button
              onClick={() => setShowDialog(true)}
              className="text-xs font-semibold text-slate-600 dark:text-neutral-300 hover:text-emerald-600 dark:hover:text-purple-400 transition cursor-pointer flex items-center gap-1.5 px-3 py-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-white/5 border border-transparent hover:border-black/5 dark:hover:border-white/5"
            >
              <Terminal className="w-3.5 h-3.5" />
              About Developer
            </button>

            <span className="h-4 w-[1px] bg-slate-200 dark:bg-white/10" />

            {/* LinkedIn */}
            <a
              href="https://www.linkedin.com/in/parth-gaur21/"
              target="_blank"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-center hover:text-blue-500 dark:hover:text-blue-400 transition duration-250 shadow-sm"
              title="LinkedIn Profile"
            >
              <Linkedin className="w-4 h-4" />
            </a>

            {/* GitHub */}
            <a
              href="https://github.com/parthgaur21"
              target="_blank"
              referrerPolicy="no-referrer"
              className="w-8 h-8 rounded-xl bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10 border border-black/5 dark:border-white/10 flex items-center justify-center hover:text-slate-900 dark:hover:text-white transition duration-250 shadow-sm"
              title="GitHub Profile"
            >
              <Github className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>

      {/* About Developer Modal/Dialog */}
      <AboutDeveloperDialog isOpen={showDialog} onClose={() => setShowDialog(false)} />
    </>
  );
}

interface AboutDeveloperDialogProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AboutDeveloperDialog({ isOpen, onClose }: AboutDeveloperDialogProps) {
  const techStack = [
    { name: "React", category: "Frontend", icon: Code, color: "text-cyan-500 bg-cyan-500/10" },
    { name: "TypeScript", category: "Language", icon: Code, color: "text-blue-500 bg-blue-500/10" },
    { name: "Tailwind CSS", category: "Styling", icon: Layers, color: "text-teal-500 bg-teal-500/10" },
    { name: "Firebase", category: "Database/Auth", icon: Database, color: "text-amber-500 bg-amber-500/10" },
    { name: "Google AI Studio", category: "Platform", icon: Cpu, color: "text-emerald-500 bg-emerald-500/10" },
    { name: "Gemini AI", category: "LLM Orchestration", icon: Cpu, color: "text-purple-500 bg-purple-500/10" },
    { name: "Node.js", category: "Runtime", icon: Database, color: "text-green-500 bg-green-500/10" },
  ];

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Overlay backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-slate-950/65 backdrop-blur-md"
          />

          {/* Modal Container */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", duration: 0.45 }}
            className="bg-white dark:bg-slate-950 w-full max-w-lg rounded-3xl border border-black/10 dark:border-white/10 shadow-[0_32px_64px_rgba(0,0,0,0.24)] overflow-hidden relative z-10 font-sans text-left"
          >
            {/* Header branding band */}
            <div className="px-6 pt-6 pb-4 flex justify-between items-center border-b border-black/5 dark:border-white/5 bg-slate-50/50 dark:bg-white/[0.01]">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-emerald-500 dark:text-purple-400" />
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-slate-400 dark:text-neutral-500">
                  Developer Profile Console
                </span>
              </div>
              <button
                onClick={onClose}
                className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-white/5 border border-black/5 dark:border-white/10 flex items-center justify-center hover:bg-slate-200 dark:hover:bg-white/10 text-neutral-500 dark:text-neutral-400 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Profile Hero */}
            <div className="p-6 space-y-6">
              <div className="flex items-start gap-4">
                {/* Profile Avatar Placeholder with developer emoji */}
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-blue-500 dark:from-purple-600 dark:to-emerald-500 flex items-center justify-center text-3xl shadow-md border border-white/10 relative shrink-0">
                  <span className="relative z-10">👨‍💻</span>
                  <div className="absolute inset-0 bg-white/10 rounded-2xl animate-pulse" />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white tracking-tight leading-none font-display">
                      Parth Gaur
                    </h2>
                    <span className="px-2.5 py-0.5 bg-emerald-500/10 dark:bg-purple-500/10 border border-emerald-500/20 dark:border-purple-500/20 text-emerald-700 dark:text-purple-300 rounded-full text-[9px] font-mono font-bold tracking-widest uppercase">
                      Developer
                    </span>
                  </div>
                  
                  <p className="text-sm font-semibold text-slate-700 dark:text-neutral-300 flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-emerald-500 dark:text-purple-400" />
                    Creator of CivicSync
                  </p>

                  <p className="text-xs text-slate-400 dark:text-neutral-500 flex items-center gap-1.5 font-medium leading-relaxed">
                    <BookOpen className="w-3.5 h-3.5 shrink-0" />
                    B.Tech Computer Science Engineering
                  </p>
                </div>
              </div>

              {/* Bio description */}
              <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 leading-relaxed font-sans">
                A software developer with a robust passion for crafting full-stack architectures, intuitive user interfaces, and advanced AI-integrated solutions. Dedicated to creating platforms that streamline workflows and foster transparent communication in civic communities.
              </p>

              {/* Technology details */}
              <div className="space-y-3">
                <h3 className="text-xs font-bold text-slate-400 dark:text-neutral-500 uppercase tracking-widest font-mono">
                  Engineered & Built Using:
                </h3>

                <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {techStack.map((tech) => {
                    const IconComp = tech.icon;
                    return (
                      <div
                        key={tech.name}
                        className="p-2.5 rounded-xl bg-slate-50 dark:bg-white/[0.02] border border-slate-100 dark:border-neutral-900/60 flex flex-col justify-between transition hover:border-black/10 dark:hover:border-white/10"
                      >
                        <div className="flex items-center gap-1.5 mb-1">
                          <div className={`p-1 rounded-lg ${tech.color} shrink-0`}>
                            <IconComp className="w-3.5 h-3.5" />
                          </div>
                          <span className="text-xs font-bold text-slate-800 dark:text-neutral-200 truncate">
                            {tech.name}
                          </span>
                        </div>
                        <span className="text-[9px] text-slate-400 dark:text-neutral-500 font-mono tracking-wide truncate">
                          {tech.category}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* External Profile Links */}
              <div className="pt-2 border-t border-black/5 dark:border-white/5 flex gap-3">
                <a
                  href="https://github.com/parthgaur21"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-850 dark:bg-white dark:hover:bg-slate-100 text-white dark:text-slate-950 font-semibold text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Github className="w-3.5 h-3.5" />
                  GitHub
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>

                <a
                  href="https://www.linkedin.com/in/parth-gaur21/"
                  target="_blank"
                  referrerPolicy="no-referrer"
                  className="flex-1 py-2 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs transition flex items-center justify-center gap-1.5 shadow-sm"
                >
                  <Linkedin className="w-3.5 h-3.5" />
                  LinkedIn
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
