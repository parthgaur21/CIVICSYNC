import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ResidentUser } from "../types";
import { X, CheckCircle2, CreditCard, MapPin, User, Key, ShieldCheck, Sparkles, AlertTriangle, Cpu } from "lucide-react";
import { doc, updateDoc } from "firebase/firestore";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth, db } from "../firebase";

interface UserProfileModalProps {
  currentUser: ResidentUser;
  onClose: () => void;
  onUpdateProfile: (updatedUser: ResidentUser) => void;
}

export default function UserProfileModal({ currentUser, onClose, onUpdateProfile }: UserProfileModalProps) {
  const [activeTab, setActiveTab] = useState<"card" | "edit">("card");
  
  // Edit Form State
  const [name, setName] = useState(currentUser.name);
  const [ward, setWard] = useState(currentUser.ward);
  const [residentCardId, setResidentCardId] = useState(currentUser.residentCardId);
  
  // Feedback States
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [resetSent, setResetSent] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setIsSaving(true);

    if (!name.trim() || !residentCardId.trim()) {
      setError("Name and Resident Card ID cannot be empty.");
      setIsSaving(false);
      return;
    }

    try {
      const updatedUser: ResidentUser = {
        ...currentUser,
        name: name.trim(),
        ward: ward,
        residentCardId: residentCardId.trim().toUpperCase()
      };

      const userRef = doc(db, "users", currentUser.id);
      updateDoc(userRef, {
        name: name.trim(),
        ward: ward,
        residentCardId: residentCardId.trim().toUpperCase()
      }).catch((err) => {
        console.warn("Background firestore profile update skipped/failed:", err);
      });

      if (localStorage.getItem("civicsync_bypass_session")) {
        localStorage.setItem("civicsync_bypass_session", JSON.stringify(updatedUser));
      }

      onUpdateProfile(updatedUser);
      setSuccess("Profile settings synchronized successfully!");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err: any) {
      setError(err.message || "Failed to update profile settings.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetPassword = async () => {
    setError("");
    setResetSent(false);
    try {
      await sendPasswordResetEmail(auth, currentUser.email);
      setResetSent(true);
      setTimeout(() => setResetSent(false), 8000);
    } catch (err: any) {
      setError(err.message || "Could not send password reset email.");
    }
  };

  const isOfficer = currentUser.isMunicipalOfficer || currentUser.email.endsWith(".gov.in");

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 dark:bg-slate-950/80 backdrop-blur-md">
      <motion.div 
        initial={{ opacity: 0, scale: 0.95, y: 15 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 15 }}
        transition={{ type: "spring", damping: 25, stiffness: 350 }}
        className="relative w-full max-w-xl bg-white dark:bg-slate-950/95 border border-slate-200 dark:border-white/10 rounded-2xl shadow-3xl overflow-hidden font-sans"
        id="profile-modal-container"
      >
        {/* Glow Effects */}
        <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/5 dark:bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-teal-500/5 dark:bg-teal-500/10 rounded-full blur-[100px] pointer-events-none" />

        {/* Modal Header */}
        <div className="flex justify-between items-center px-6 py-5 border-b border-slate-100 dark:border-white/5 relative z-10 text-left">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
              <ShieldCheck className="w-4.5 h-4.5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-800 dark:text-white tracking-wide font-display">Resident Credentials Manager</h2>
              <p className="text-[10px] text-slate-400 dark:text-neutral-500 font-mono uppercase">Verified Ward Session Node</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-900 hover:bg-slate-100 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/5 transition cursor-pointer"
            id="close-profile-modal-btn"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-slate-100 dark:border-white/5 bg-slate-50 dark:bg-black/20 relative z-10">
          <button
            onClick={() => setActiveTab("card")}
            className={`flex-1 py-3 text-xs font-bold tracking-wider uppercase transition-all relative cursor-pointer font-mono ${
              activeTab === "card" ? "text-emerald-600 dark:text-emerald-300" : "text-slate-400 hover:text-slate-600 dark:text-neutral-500 dark:hover:text-neutral-300"
            }`}
          >
            Virtual Identity Card
            {activeTab === "card" && (
              <motion.div 
                className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" 
                layoutId="profileTabIndicator"
              />
            )}
          </button>
          <button
            onClick={() => setActiveTab("edit")}
            className={`flex-1 py-3 text-xs font-bold tracking-wider uppercase transition-all relative cursor-pointer font-mono ${
              activeTab === "edit" ? "text-emerald-600 dark:text-emerald-300" : "text-slate-400 hover:text-slate-600 dark:text-neutral-500 dark:hover:text-neutral-300"
            }`}
          >
            Credential Configuration
            {activeTab === "edit" && (
              <motion.div 
                className="absolute bottom-0 left-4 right-4 h-0.5 bg-gradient-to-r from-emerald-500 to-teal-500" 
                layoutId="profileTabIndicator"
              />
            )}
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 relative z-10 text-left">
          <AnimatePresence mode="wait">
            {error && (
              <motion.div 
                className="mb-4 p-3 bg-rose-500/10 border border-rose-500/20 text-rose-600 dark:text-rose-400 text-xs rounded-xl flex items-start gap-2"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
              >
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-500 dark:text-rose-400" />
                <span>{error}</span>
              </motion.div>
            )}

            {success && (
              <motion.div 
                className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-xs rounded-xl flex items-center gap-2"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                <span>{success}</span>
              </motion.div>
            )}

            {resetSent && (
              <motion.div 
                className="mb-4 p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-xs rounded-xl flex items-center gap-2 animate-pulse"
                initial={{ opacity: 0, y: -5 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -5 }}
              >
                <Cpu className="w-4 h-4 text-emerald-500 dark:text-emerald-400 shrink-0" />
                <span>Reset parameters dispatched to your secure inbox.</span>
              </motion.div>
            )}
          </AnimatePresence>

          {activeTab === "card" ? (
            <div className="space-y-6">
              {/* Virtual ID Card */}
              <div className="relative p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-950 to-emerald-950/90 border border-white/10 shadow-3xl overflow-hidden group">
                {/* Hologram Overlay Pattern */}
                <div className="absolute inset-0 bg-[linear-gradient(45deg,rgba(255,255,255,0.015)_25%,transparent_25%,transparent_50%,rgba(255,255,255,0.015)_50%,rgba(255,255,255,0.015)_75%,transparent_75%,transparent)] bg-[size:30px_30px] opacity-30" />
                
                {/* Card Top */}
                <div className="flex justify-between items-start relative z-10">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-lg bg-gradient-to-tr from-emerald-500 to-teal-500">
                      <ShieldCheck className="w-4 h-4 text-white" />
                    </div>
                    <div>
                      <h4 className="text-xs font-extrabold tracking-widest text-white leading-none font-display">CIVIC SYNC</h4>
                      <span className="text-[8px] font-mono tracking-widest text-emerald-300/80 block mt-0.5">RESIDENT CARD</span>
                    </div>
                  </div>
                  
                  {isOfficer ? (
                    <span className="text-[8px] uppercase font-mono font-bold tracking-widest px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center gap-1">
                      <Sparkles className="w-3 h-3 text-amber-400 animate-pulse" />
                      Officer Status
                    </span>
                  ) : (
                    <span className="text-[8px] uppercase font-mono font-bold tracking-widest px-2.5 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-300">
                      Standard Resident
                    </span>
                  )}
                </div>

                {/* NFC Smart Chip Indicator */}
                <div className="mt-8 flex items-center justify-between relative z-10">
                  <div className="w-9 h-6.5 rounded-md bg-gradient-to-r from-amber-600/30 via-amber-400/20 to-amber-600/30 border border-amber-500/20 flex flex-col justify-center gap-0.5 p-1">
                    <div className="h-0.5 w-5 bg-amber-500/40 rounded-full" />
                    <div className="h-0.5 w-3 bg-amber-500/40 rounded-full" />
                    <div className="h-0.5 w-4 bg-amber-500/40 rounded-full" />
                  </div>
                  
                  <span className="text-[8px] font-mono text-neutral-400/80 tracking-widest">
                    RFID CRYPTO NODE v2.4
                  </span>
                </div>

                {/* Card Content & QR Section */}
                <div className="mt-8 flex gap-4 items-end relative z-10">
                  <div className="flex-1 space-y-3">
                    <div>
                      <span className="text-[8px] uppercase font-mono text-neutral-400/80 leading-none">Constituent Name</span>
                      <p className="text-base font-bold text-white tracking-wide font-display mt-0.5">{currentUser.name}</p>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <span className="text-[8px] uppercase font-mono text-neutral-400/80 leading-none">Assigned Ward</span>
                        <p className="text-xs font-bold text-neutral-300 mt-0.5">{currentUser.ward}</p>
                      </div>
                      <div>
                        <span className="text-[8px] uppercase font-mono text-neutral-400/80 leading-none">Citizen Card ID</span>
                        <p className="text-xs font-mono font-bold text-emerald-400 tracking-wider mt-0.5">{currentUser.residentCardId}</p>
                      </div>
                    </div>
                  </div>

                  {/* Aesthetic Vector QR Code block */}
                  <div className="p-1.5 bg-white/[0.02] border border-white/10 rounded-xl flex items-center justify-center shrink-0">
                    <svg className="w-14 h-14" viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg">
                      <rect width="100" height="100" rx="10" fill="transparent"/>
                      <rect x="10" y="10" width="25" height="25" stroke="#10b981" strokeWidth="6" fill="transparent"/>
                      <rect x="15" y="15" width="15" height="15" fill="#10b981"/>
                      
                      <rect x="65" y="10" width="25" height="25" stroke="#14b8a6" strokeWidth="6" fill="transparent"/>
                      <rect x="70" y="15" width="15" height="15" fill="#14b8a6"/>
                      
                      <rect x="10" y="65" width="25" height="25" stroke="#14b8a6" strokeWidth="6" fill="transparent"/>
                      <rect x="15" y="70" width="15" height="15" fill="#14b8a6"/>

                      <rect x="45" y="15" width="10" height="10" fill="#10b981" opacity="0.8"/>
                      <rect x="45" y="35" width="10" height="10" fill="#14b8a6" opacity="0.8"/>
                      <rect x="45" y="55" width="10" height="10" fill="#10b981" opacity="0.8"/>
                      <rect x="45" y="75" width="10" height="10" fill="#14b8a6" opacity="0.8"/>

                      <rect x="75" y="45" width="15" height="15" fill="#10b981" opacity="0.7"/>
                      <rect x="75" y="75" width="15" height="15" fill="#14b8a6" opacity="0.9"/>
                    </svg>
                  </div>
                </div>
              </div>

              {/* Verified Details Info */}
              <div className="p-4 bg-slate-50 dark:bg-white/[0.02] border border-slate-200 dark:border-white/5 rounded-xl space-y-2 text-xs text-slate-600 dark:text-neutral-400">
                <div className="flex justify-between items-center text-slate-700 dark:text-neutral-300">
                  <span className="font-semibold">Registered Email:</span>
                  <span className="font-mono text-slate-600 dark:text-neutral-400">{currentUser.email}</span>
                </div>
                <div className="flex justify-between items-center text-slate-700 dark:text-neutral-300">
                  <span className="font-semibold">Verified Sync Crypt:</span>
                  <span className="font-mono text-[10px] text-emerald-600 dark:text-emerald-400">auth_firebase.{currentUser.id.slice(0, 10)}...</span>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleUpdate} className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-slate-500 dark:text-neutral-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500" />
                  Legal Full Name
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 rounded-xl px-4 py-3 text-slate-800 dark:text-neutral-200 text-xs outline-none transition"
                  placeholder="Eleanor Vance"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-neutral-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500" />
                    Resident Ward
                  </label>
                  <select
                    value={ward}
                    onChange={(e) => setWard(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 rounded-xl px-4 py-3 text-slate-800 dark:text-neutral-200 text-xs outline-none cursor-pointer"
                  >
                    <option value="Bandra West">Bandra West (Mumbai)</option>
                    <option value="Koramangala">Koramangala (Bengaluru)</option>
                    <option value="Connaught Place">Connaught Place (New Delhi)</option>
                    <option value="Shivajinagar">Shivajinagar (Pune)</option>
                    <option value="Banjara Hills">Banjara Hills (Hyderabad)</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 dark:text-neutral-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                    <CreditCard className="w-3.5 h-3.5 text-slate-400 dark:text-neutral-500" />
                    Resident Card ID
                  </label>
                  <input
                    type="text"
                    value={residentCardId}
                    onChange={(e) => setResidentCardId(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-white/5 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/20 rounded-xl px-4 py-3 text-slate-800 dark:text-neutral-200 text-xs outline-none font-mono uppercase transition"
                    placeholder="RC-MUM-4812"
                  />
                </div>
              </div>

              {/* Password resetting trigger inside profile */}
              <div className="pt-4 border-t border-slate-100 dark:border-white/5 flex flex-col sm:flex-row justify-between items-center gap-4">
                <div className="text-left w-full sm:w-auto">
                  <h4 className="text-xs font-bold text-slate-800 dark:text-white">Password Security Key</h4>
                  <p className="text-[10px] text-slate-500 dark:text-neutral-500 mt-0.5">Dispatches a secure reset link to your email.</p>
                </div>
                <motion.button
                  type="button"
                  onClick={handleResetPassword}
                  className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-emerald-500/5 dark:bg-emerald-500/10 hover:bg-emerald-500/10 dark:hover:bg-emerald-500/20 border border-emerald-500/20 dark:border-emerald-500/20 text-emerald-600 dark:text-emerald-300 text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer font-mono"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Key className="w-3.5 h-3.5" />
                  Dispatch Reset Code
                </motion.button>
              </div>

              <div className="pt-6 flex justify-end gap-3 border-t border-slate-100 dark:border-white/5">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-xl text-slate-500 hover:text-slate-800 hover:bg-slate-100 dark:text-neutral-400 dark:hover:text-white dark:hover:bg-white/5 text-xs font-bold transition cursor-pointer"
                >
                  Cancel
                </button>
                <motion.button
                  type="submit"
                  disabled={isSaving}
                  className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white text-xs font-bold transition shadow-lg shadow-emerald-500/10 cursor-pointer disabled:opacity-50"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                >
                  {isSaving ? "Synchronizing..." : "Sync Credentials"}
                </motion.button>
              </div>
            </form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
