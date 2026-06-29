import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { CivicImpactData } from "../types/rewards";
import { 
  loadUserRewards, 
  saveUserRewards, 
  triggerAction, 
  awardPointsDirectly 
} from "../utils/rewardsManager";
import { motion, AnimatePresence } from "motion/react";
import { Sparkles, Trophy, Award, Heart, MessageSquare, ShieldCheck, Flame, Zap } from "lucide-react";

interface ToastNotification {
  id: string;
  message: string;
}

interface RewardsContextType {
  rewards: CivicImpactData | null;
  triggerRewardAction: (
    actionType: "submit_report" | "verify_report" | "resolve_report" | "comment" | "invite" | "daily_login",
    dynamicPoints?: number,
    dynamicExplanation?: string
  ) => void;
  awardPointsManual: (points: number, name: string) => void;
  showToast: (message: string) => void;
  syncUser: (userId: string) => void;
}

const RewardsContext = createContext<RewardsContextType | undefined>(undefined);

export function useRewards() {
  const context = useContext(RewardsContext);
  if (!context) {
    throw new Error("useRewards must be used within a RewardsProvider");
  }
  return context;
}

export function RewardsProvider({ children, currentUserId }: { children: ReactNode; currentUserId: string | undefined }) {
  const [rewards, setRewards] = useState<CivicImpactData | null>(null);
  const [toasts, setToasts] = useState<ToastNotification[]>([]);

  // Synchronize state when the active user changes
  const syncUser = (userId: string) => {
    if (!userId) {
      setRewards(null);
      return;
    }
    const data = loadUserRewards(userId);
    setRewards(data);
  };

  useEffect(() => {
    if (currentUserId) {
      syncUser(currentUserId);
    } else {
      setRewards(null);
    }
  }, [currentUserId]);

  const showToast = (message: string) => {
    const id = "toast-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7);
    setToasts((prev) => [...prev, { id, message }]);
    
    // Automatically dismiss toast after 5 seconds
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  };

  const triggerRewardAction = (
    actionType: "submit_report" | "verify_report" | "resolve_report" | "comment" | "invite" | "daily_login",
    dynamicPoints?: number,
    dynamicExplanation?: string
  ) => {
    if (!currentUserId) return;
    
    const activeData = loadUserRewards(currentUserId);
    
    // Process actions through our rewardsManager which updates localStorage
    const newToasts = triggerAction(currentUserId, actionType, dynamicPoints, dynamicExplanation);
    
    // Load updated state
    const updated = loadUserRewards(currentUserId);
    setRewards(updated);
    
    // Trigger toasts sequentially
    newToasts.forEach((msg, idx) => {
      setTimeout(() => {
        showToast(msg);
      }, idx * 400);
    });
  };

  const awardPointsManual = (points: number, name: string) => {
    if (!currentUserId || !rewards) return;
    
    const { updated, toasts: newToasts } = awardPointsDirectly(rewards, points, name);
    setRewards(updated);
    saveUserRewards(currentUserId, updated);
    
    newToasts.forEach((msg, idx) => {
      setTimeout(() => {
        showToast(msg);
      }, idx * 400);
    });
  };

  return (
    <RewardsContext.Provider value={{ rewards, triggerRewardAction, awardPointsManual, showToast, syncUser }}>
      {children}
      
      {/* GLOBAL TOAST NOTIFICATION RENDERER */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3.5 max-w-sm pointer-events-none">
        <AnimatePresence>
          {toasts.map((toast) => {
            const isPoint = toast.message.includes("+");
            const isLevel = toast.message.includes("LEVEL UP");
            const isBadge = toast.message.includes("BADGE");
            const isAch = toast.message.includes("Achievement");

            return (
              <motion.div
                key={toast.id}
                initial={{ opacity: 0, y: 30, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, x: 50, scale: 0.95 }}
                transition={{ type: "spring", stiffness: 400, damping: 25 }}
                className="pointer-events-auto flex items-start gap-3 bg-[#0d0a21]/90 backdrop-blur-xl border border-emerald-500/30 shadow-2xl p-4 rounded-2xl shadow-emerald-900/10 min-w-[280px]"
              >
                <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
                  {isLevel ? (
                    <Trophy className="w-5 h-5 text-yellow-400" />
                  ) : isBadge ? (
                    <Award className="w-5 h-5 text-purple-400 animate-pulse" />
                  ) : isAch ? (
                    <Sparkles className="w-5 h-5 text-amber-400" />
                  ) : (
                    <Zap className="w-5 h-5 text-emerald-400" />
                  )}
                </div>
                
                <div className="space-y-0.5">
                  <span className="block text-[11px] font-mono uppercase tracking-widest text-emerald-500 font-bold">
                    {isLevel ? "Level Up" : isBadge ? "Badge Unlocked" : isAch ? "Achievement Unlocked" : "Civic Action"}
                  </span>
                  <p className="text-xs font-bold text-neutral-100 leading-relaxed">
                    {toast.message}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </RewardsContext.Provider>
  );
}
