import React, { useState, useRef, useCallback } from "react";
import { motion, useSpring, useTransform } from "motion/react";

interface TiltProps {
  children: React.ReactNode;
  className?: string;
  maxTilt?: number; // strictly max 8 degrees
  perspective?: number;
  scale?: number;
  glareOpacity?: number;
  id?: string;
  key?: React.Key;
}

export default function Tilt({
  children,
  className = "",
  maxTilt = 8, // Strictly capped at 8 degrees max as requested
  perspective = 1000,
  scale = 1.02,
  glareOpacity = 0.4,
  id
}: TiltProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Smooth springs for high FPS and lag-free animations
  const rotateX = useSpring(0, { damping: 25, stiffness: 200 });
  const rotateY = useSpring(0, { damping: 25, stiffness: 200 });
  const springScale = useSpring(1, { damping: 25, stiffness: 200 });
  
  // Glare position springs
  const glareX = useSpring(-100, { damping: 25, stiffness: 200 });
  const glareY = useSpring(-100, { damping: 25, stiffness: 200 });
  const glareAlpha = useSpring(0, { damping: 25, stiffness: 200 });

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = containerRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Calculate mouse position relative to the element center (-0.5 to 0.5)
    const relativeX = (e.clientX - rect.left) / width - 0.5;
    const relativeY = (e.clientY - rect.top) / height - 0.5;

    // Constrain tilt to maximum 8 degrees
    const tiltX = -relativeY * maxTilt;
    const tiltY = relativeX * maxTilt;

    rotateX.set(tiltX);
    rotateY.set(tiltY);
    springScale.set(scale);

    // Dynamic Glare tracking
    const percentageX = ((e.clientX - rect.left) / width) * 100;
    const percentageY = ((e.clientY - rect.top) / height) * 100;
    glareX.set(percentageX);
    glareY.set(percentageY);
    glareAlpha.set(glareOpacity);
  }, [maxTilt, scale, glareOpacity, rotateX, rotateY, springScale, glareX, glareY, glareAlpha]);

  const handleMouseLeave = useCallback(() => {
    rotateX.set(0);
    rotateY.set(0);
    springScale.set(1);
    glareAlpha.set(0);
  }, [rotateX, rotateY, springScale, glareAlpha]);

  // Translate variables to spring-based linear gradients for glare shine
  const glareBg = useTransform(
    [glareX, glareY, glareAlpha],
    ([x, y, alpha]) => 
      `radial-gradient(circle at ${x}% ${y}%, rgba(255, 255, 255, ${alpha}) 0%, rgba(255, 255, 255, 0) 60%)`
  );

  return (
    <motion.div
      id={id}
      ref={containerRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transformStyle: "preserve-3d",
        perspective: `${perspective}px`,
        rotateX,
        rotateY,
        scale: springScale,
      }}
      className={`relative transition-shadow duration-300 ${className}`}
    >
      {/* Glare/Shine Effect */}
      <motion.div
        className="absolute inset-0 pointer-events-none rounded-[inherit] z-30"
        style={{
          background: glareBg,
          mixBlendMode: "overlay",
        }}
      />
      
      {/* Depth Shadow Emitter (emitted down in Z-space) */}
      <div 
        className="absolute inset-0 rounded-[inherit] bg-purple-500/5 blur-xl pointer-events-none transition-all duration-300 -z-10 group-hover:bg-purple-500/10"
        style={{
          transform: "translateZ(-20px) scale(0.95)",
        }}
      />

      {/* Children component with translateZ capability */}
      <div style={{ transform: "translateZ(15px)", transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </motion.div>
  );
}
