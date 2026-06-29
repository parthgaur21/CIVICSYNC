import React from "react";
import { motion } from "motion/react";

interface CivicSyncLogoProps {
  className?: string;
  sizeClassName?: string; // e.g. "w-12 h-12" or "w-10 h-10 md:w-12 md:h-12"
  animateFloating?: boolean;
  animateSlowRotation?: boolean;
  glow?: "none" | "cyan" | "blue-green" | "subtle";
  hoverScale?: boolean;
  circular?: boolean;
  theme?: "light" | "dark" | "auto";
}

export default function CivicSyncLogo({
  className = "",
  sizeClassName = "w-12 h-12",
  animateFloating = false,
  animateSlowRotation = false,
  glow = "none",
  hoverScale = false,
  circular = false,
  theme = "auto"
}: CivicSyncLogoProps) {
  // Combine custom glows
  const glowClasses = {
    none: "",
    cyan: "drop-shadow-[0_0_15px_rgba(6,182,212,0.45)] dark:drop-shadow-[0_0_15px_rgba(6,182,212,0.45)]",
    "blue-green": "drop-shadow-[0_0_20px_rgba(16,185,129,0.35)] dark:drop-shadow-[0_0_20px_rgba(6,182,212,0.4)]",
    subtle: "drop-shadow-[0_4px_12px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_0_8px_rgba(6,182,212,0.2)]"
  };

  const selectedGlow = glowClasses[glow] || "";

  // Set up Framer Motion variants
  const getVariants = () => {
    if (animateSlowRotation) {
      return {
        animate: {
          rotate: [0, 4, -4, 0],
          transition: {
            duration: 6,
            repeat: Infinity,
            ease: "easeInOut"
          }
        }
      };
    }
    if (animateFloating) {
      return {
        animate: {
          y: [0, -6, 0],
          transition: {
            duration: 4,
            repeat: Infinity,
            ease: "easeInOut"
          }
        }
      };
    }
    return {};
  };

  const hoverAnimation = hoverScale
    ? {
        scale: 1.05,
        filter: "drop-shadow(0 0 12px rgba(6, 182, 212, 0.5))",
        transition: { duration: 0.3, ease: "easeOut" }
      }
    : undefined;

  const logoSvg = (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 512 512"
      className="w-full h-full select-none"
      aria-label="CivicSync Official Logo"
      role="img"
    >
      <defs>
        {/* Green C Shape Gradient */}
        <linearGradient id="c-shape-grad-comp" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#bef264" />
          <stop offset="40%" stopColor="#84cc16" />
          <stop offset="100%" stopColor="#10b981" />
        </linearGradient>

        {/* Hand Gradient */}
        <linearGradient id="hand-grad-comp" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="60%" stopColor="#06b6d4" />
          <stop offset="100%" stopColor="#22d3ee" />
        </linearGradient>

        {/* Leaf Gradient */}
        <linearGradient id="leaf-grad-comp" x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#047857" />
          <stop offset="50%" stopColor="#10b981" />
          <stop offset="100%" stopColor="#bef264" />
        </linearGradient>

        {/* Main Central Tower Gradients */}
        <linearGradient id="building-mid-left-comp" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0369a1" />
          <stop offset="100%" stopColor="#0284c7" />
        </linearGradient>
        <linearGradient id="building-mid-right-comp" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0ea5e9" />
        </linearGradient>

        {/* Left Tower Gradients */}
        <linearGradient id="building-left-left-comp" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0f766e" />
          <stop offset="100%" stopColor="#0d9488" />
        </linearGradient>
        <linearGradient id="building-left-right-comp" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#0d9488" />
          <stop offset="100%" stopColor="#14b8a6" />
        </linearGradient>

        {/* Right Tower Gradients */}
        <linearGradient id="building-right-left-comp" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor="#2563eb" />
        </linearGradient>
        <linearGradient id="building-right-right-comp" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#2563eb" />
          <stop offset="100%" stopColor="#3b82f6" />
        </linearGradient>
      </defs>

      {/* Main Graphics scaled down and positioned */}
      <g transform="translate(0, -10)">
        {/* 1. Green C Shape */}
        <path
          d="M 370 140 C 340 95, 275 80, 220 85 C 140 92, 85 160, 80 240 C 75 320, 130 395, 210 415 C 255 425, 290 415, 310 400 C 270 410, 230 405, 195 385 C 135 350, 115 285, 125 225 C 135 165, 185 115, 250 110 C 300 106, 345 125, 370 140 Z"
          fill="url(#c-shape-grad-comp)"
        />

        {/* 2. Triple Buildings */}
        {/* Left Tower */}
        <g id="tower-left-comp">
          <path d="M 210 245 L 225 235 L 225 320 L 210 330 Z" fill="url(#building-left-left-comp)" />
          <path d="M 225 235 L 240 245 L 240 330 L 225 320 Z" fill="url(#building-left-right-comp)" />
          <rect x="215" y="255" width="4" height="8" rx="0.5" fill="#e0f2fe" opacity="0.6" transform="skewY(-30) translate(62, -10)" />
          <rect x="215" y="275" width="4" height="8" rx="0.5" fill="#e0f2fe" opacity="0.6" transform="skewY(-30) translate(62, -10)" />
          <rect x="229" y="255" width="4" height="8" rx="0.5" fill="#e0f2fe" opacity="0.7" transform="skewY(30) translate(-92, -135)" />
          <rect x="229" y="275" width="4" height="8" rx="0.5" fill="#e0f2fe" opacity="0.7" transform="skewY(30) translate(-92, -135)" />
        </g>

        {/* Center Tower */}
        <g id="tower-center-comp">
          <path d="M 245 180 L 270 160 L 270 335 L 245 355 Z" fill="url(#building-mid-left-comp)" />
          <path d="M 270 160 L 295 180 L 295 355 L 270 335 Z" fill="url(#building-mid-right-comp)" />
          <path d="M 245 180 L 270 160 L 295 180 L 270 195 Z" fill="#38bdf8" opacity="0.4" />
          <g opacity="0.8">
            <rect x="251" y="200" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="251" y="225" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="251" y="250" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="251" y="275" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="251" y="300" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="260" y="207" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="260" y="232" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="260" y="257" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="260" y="282" width="6" height="12" rx="1" fill="#f0f9ff" />
            <rect x="260" y="307" width="6" height="12" rx="1" fill="#f0f9ff" />
          </g>
          <g opacity="0.9">
            <rect x="274" y="207" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="274" y="232" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="274" y="257" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="274" y="282" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="274" y="307" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="283" y="200" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="283" y="225" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="283" y="250" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="283" y="275" width="6" height="12" rx="1" fill="#e0f2fe" />
            <rect x="283" y="300" width="6" height="12" rx="1" fill="#e0f2fe" />
          </g>
        </g>

        {/* Right Tower */}
        <g id="tower-right-comp">
          <path d="M 300 240 L 315 230 L 315 325 L 300 335 Z" fill="url(#building-right-left-comp)" />
          <path d="M 315 230 L 330 240 L 330 335 L 315 325 Z" fill="url(#building-right-right-comp)" />
          <rect x="320" y="250" width="4" height="8" rx="0.5" fill="#e0f2fe" />
          <rect x="320" y="265" width="4" height="8" rx="0.5" fill="#e0f2fe" />
          <rect x="320" y="280" width="4" height="8" rx="0.5" fill="#e0f2fe" />
        </g>

        {/* 3. Green Leaves/Sprout */}
        <g id="leaf-sprout-comp">
          <path d="M 145 280 C 150 260, 165 220, 215 210" fill="none" stroke="url(#leaf-grad-comp)" strokeWidth="4.5" strokeLinecap="round" />
          <path d="M 185 215 C 170 190, 180 160, 210 155 C 215 175, 205 200, 185 215 Z" fill="url(#leaf-grad-comp)" stroke="#15803d" strokeWidth="1" />
          <path d="M 160 250 C 142 240, 142 215, 165 210 C 175 220, 172 240, 160 250 Z" fill="url(#leaf-grad-comp)" stroke="#15803d" strokeWidth="1" />
        </g>

        {/* 4. Cradling Hand */}
        <path
          d="M 170 345 C 170 345, 195 400, 256 410 C 320 420, 360 380, 375 350 C 385 330, 380 325, 370 335 C 360 345, 345 365, 315 375 C 275 388, 230 375, 205 350 C 190 335, 180 335, 170 345 Z"
          fill="url(#hand-grad-comp)"
        />

        {/* 5. Wireless Wifi Signal Waves */}
        <g id="wifi-waves-comp" fill="none" stroke="#84cc16" strokeLinecap="round">
          <circle cx="340" cy="210" r="6" fill="#84cc16" stroke="none" />
          <path d="M 324 190 C 335 178, 352 178, 363 190" strokeWidth="4.5" />
          <path d="M 312 174 C 332 154, 362 154, 382 174" strokeWidth="4.5" />
        </g>
      </g>
    </svg>
  );

  const containerClasses = `${sizeClassName} ${selectedGlow} ${className} flex items-center justify-center transition-all duration-300`;

  if (circular) {
    return (
      <div className={`${containerClasses} overflow-hidden rounded-full p-1 border border-black/5 dark:border-white/10 bg-slate-50 dark:bg-black/40 shadow-inner`}>
        <motion.div
          className="w-full h-full"
          variants={getVariants()}
          animate={(animateFloating || animateSlowRotation) ? "animate" : undefined}
          whileHover={hoverAnimation}
        >
          {logoSvg}
        </motion.div>
      </div>
    );
  }

  return (
    <motion.div
      className={containerClasses}
      variants={getVariants()}
      animate={(animateFloating || animateSlowRotation) ? "animate" : undefined}
      whileHover={hoverAnimation}
    >
      {logoSvg}
    </motion.div>
  );
}
