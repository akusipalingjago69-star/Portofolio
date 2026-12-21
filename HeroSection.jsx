"use client";

import React, { useState, useEffect } from "react";
import { motion, useMotionValue, useTransform, useSpring } from "framer-motion";
import {
  Code2,
  Boxes,
  Cpu,
  GitBranch,
  Database,
  Gamepad2,
  FolderKanban,
  Sparkles,
  ArrowRight,
  Mail,
  Layers,
  Save,
  Ghost,
  Terminal,
} from "lucide-react";

export default function HeroSection() {
  // Mouse Parallax Setup
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);

  const springConfig = { damping: 25, stiffness: 150 };
  const dx = useSpring(mouseX, springConfig);
  const dy = useSpring(mouseY, springConfig);

  // Parallax transform layers
  const bgParallaxX = useTransform(dx, [-0.5, 0.5], [-20, 20]);
  const bgParallaxY = useTransform(dy, [-0.5, 0.5], [-20, 20]);
  const fgParallaxX = useTransform(dx, [-0.5, 0.5], [15, -15]);
  const fgParallaxY = useTransform(dy, [-0.5, 0.5], [15, -15]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const { innerWidth, innerHeight } = window;
      const x = e.clientX / innerWidth - 0.5;
      const y = e.clientY / innerHeight - 0.5;
      mouseX.set(x);
      mouseY.set(y);
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [mouseX, mouseY]);

  // Framer Motion Animation Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.12,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 25 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] },
    },
  };

  const floatingBadges = [
    { title: "Gameplay Programming", icon: Gamepad2 },
    { title: "AI Systems", icon: Cpu },
    { title: "Save & Load", icon: Save },
    { title: "Horror Game Mechanics", icon: Ghost },
    { title: "Unity Editor", icon: Layers },
    { title: "C# Architecture", icon: Code2 },
    { title: "Blender Assets", icon: Boxes },
  ];

  const techStack = [
    "Unity",
    "C#",
    "Gameplay Systems",
    "AI",
    "Blender",
    "Git",
    "Firebase",
    "React",
    "Next.js",
  ];

  return (
    <section className="relative min-h-screen w-full overflow-hidden bg-[#030712] text-slate-100 flex items-center justify-center pt-20 lg:pt-0 selection:bg-[#1797E6]/30 selection:text-white">
      {/* ========================================== */}
      {/* BACKGROUND LAYER (Grid, Glows, Particles)  */}
      {/* ========================================== */}
      <motion.div
        style={{ x: bgParallaxX, y: bgParallaxY }}
        className="absolute inset-0 pointer-events-none z-0"
      >
        {/* Ambient Gradient Blurs */}
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] bg-[#1797E6]/15 rounded-full blur-[140px]" />
        <div className="absolute bottom-1/4 right-1/4 w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[160px]" />
        
        {/* Animated Cyber Grid */}
        <div 
          className="absolute inset-0 bg-[linear-gradient(to_right,#1f293d15_1px,transparent_1px),linear-gradient(to_bottom,#1f293d15_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]"
        />

        {/* Floating Background Particles & Floating Code Symbols */}
        <div className="absolute inset-0 opacity-30 overflow-hidden">
          {["{ }", "01", "=>", "</>", "struct", "void", "float"].map((symbol, idx) => (
            <motion.span
              key={idx}
              initial={{
                x: Math.random() * 1000 - 500,
                y: Math.random() * 800 - 400,
                opacity: 0.2,
              }}
              animate={{
                y: [0, -30, 0],
                opacity: [0.2, 0.6, 0.2],
              }}
              transition={{
                duration: 4 + idx * 2,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              className="absolute font-mono text-xs text-[#1797E6] select-none"
              style={{
                top: `${15 + idx * 12}%`,
                left: `${10 + idx * 13}%`,
              }}
            >
              {symbol}
            </motion.span>
          ))}
        </div>
      </motion.div>

      {/* ========================================== */}
      {/* MAIN CONTENT CONTAINER (Balanced 2 Columns) */}
      {/* ========================================== */}
      <div className="container relative z-10 mx-auto px-6 max-w-7xl h-full flex flex-col justify-center py-12">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center"
        >
          {/* -------------------------------------- */}
          {/* LEFT SIDE: HERO CONTENT & TYPOGRAPHY  */}
          {/* -------------------------------------- */}
          <div className="lg:col-span-7 flex flex-col items-start space-y-6 text-left order-2 lg:order-1">
            
            {/* Availability & Greeting Badges */}
            <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#1797E6]/30 bg-[#1797E6]/10 px-3.5 py-1 text-xs font-medium text-[#1797E6] backdrop-blur-md">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Available for Freelance
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/60 px-3.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-md">
                <span>👋 Hello, I'm</span>
              </div>
            </motion.div>

            {/* Name Heading */}
            <motion.h1
              variants={itemVariants}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white leading-[1.1]"
            >
              Ihsan Hilmi Ubaidillah
            </motion.h1>

            {/* Gradient Subtitle */}
            <motion.div variants={itemVariants}>
              <h2 className="text-2xl sm:text-3xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-[#1797E6] via-cyan-300 to-blue-500 tracking-wide">
                Unity Game Programmer
              </h2>
            </motion.div>

            {/* Supporting Headline */}
            <motion.p
              variants={itemVariants}
              className="text-lg sm:text-xl font-medium text-slate-200 leading-relaxed max-w-2xl"
            >
              Building immersive gameplay systems with C# while bringing ideas to life through interactive 3D experiences.
            </motion.p>

            {/* Detailed Description */}
            <motion.p
              variants={itemVariants}
              className="text-sm sm:text-base text-slate-400 leading-relaxed max-w-2xl font-normal"
            >
              I specialize in developing gameplay mechanics, AI systems, player interactions, optimization, and complete game systems using Unity and C#. I also create and integrate 3D assets with Blender, allowing me to build polished and engaging game experiences from concept to completion.
            </motion.p>

            {/* Action Call-to-Actions (CTAs) */}
            <motion.div
              variants={itemVariants}
              className="flex flex-wrap items-center gap-4 pt-2 w-full sm:w-auto"
            >
              {/* Primary Button */}
              <motion.a
                href="#projects"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="relative group rounded-xl bg-[#1797E6] px-7 py-3.5 text-sm font-semibold text-white shadow-lg shadow-[#1797E6]/25 transition-all duration-300 hover:bg-[#1582c7] hover:shadow-[#1797E6]/40 flex items-center justify-center gap-2 overflow-hidden w-full sm:w-auto"
              >
                <div className="absolute inset-0 rounded-xl p-[1px] bg-gradient-to-r from-cyan-300 to-blue-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
                <span>View My Projects</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-300 group-hover:translate-x-1" />
              </motion.a>

              {/* Secondary Glassmorphism Button */}
              <motion.a
                href="#contact"
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.97 }}
                className="rounded-xl border border-slate-700/80 bg-slate-900/40 px-7 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-md transition-all duration-300 hover:bg-slate-800/60 hover:border-slate-500 hover:text-white flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                <Mail className="w-4 h-4 text-slate-400" />
                <span>Contact Me</span>
              </motion.a>
            </motion.div>

            {/* Tech Stack Pills */}
            <motion.div
              variants={itemVariants}
              className="pt-4 border-t border-slate-800/80 w-full"
            >
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-3">
                Core Technologies & Skills
              </p>
              <div className="flex flex-wrap gap-2">
                {techStack.map((tech, i) => (
                  <span
                    key={i}
                    className="rounded-md border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-xs font-medium text-slate-300 backdrop-blur-sm transition-colors hover:border-[#1797E6]/40 hover:text-[#1797E6]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          </div>

          {/* -------------------------------------- */}
          {/* RIGHT SIDE: CENTERPIECE PORTRAIT & UI  */}
          {/* -------------------------------------- */}
          <div className="lg:col-span-5 relative flex items-center justify-center order-1 lg:order-2 my-8 lg:my-0">
            <motion.div
              style={{ x: fgParallaxX, y: fgParallaxY }}
              className="relative w-full max-w-[420px] aspect-square flex items-center justify-center"
            >
              {/* Soft Ambient Rim Glow behind frame */}
              <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-[#1797E6]/30 via-blue-600/20 to-cyan-400/30 blur-3xl transform scale-110" />

              {/* Glassmorphism Floating Frame Base */}
              <motion.div
                animate={{ y: [-8, 8, -8] }}
                transition={{
                  duration: 6,
                  repeat: Infinity,
                  ease: "easeInOut",
                }}
                className="relative w-full h-full rounded-full p-2 bg-gradient-to-b from-slate-700/50 via-slate-900/40 to-slate-950/80 border border-slate-700/60 shadow-2xl shadow-[#1797E6]/10 backdrop-blur-xl flex items-center justify-center"
              >
                {/* Inner Decorative Circle Border */}
                <div className="w-full h-full rounded-full border border-[#1797E6]/20 bg-gradient-to-b from-slate-900/80 to-slate-950 relative overflow-hidden flex items-center justify-center">
                  
                  {/* Portrait Placeholder / Cutout Image Container */}
                  <div className="relative w-full h-full flex items-end justify-center pt-8">
                    {/* SVG Silhouette Placeholder (Replace with actual clean cut-out image) */}
                    <img
                      src="/api/placeholder/400/400"
                      alt="Ihsan Hilmi Ubaidillah"
                      className="w-[85%] h-[85%] object-cover object-top rounded-full filter drop-shadow-[0_10px_25px_rgba(23,151,230,0.25)]"
                      onError={(e) => {
                        // Fallback UI if image fails to load
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'flex';
                      }}
                    />
                    
                    {/* Fallback Graphic Avatar */}
                    <div className="hidden absolute inset-0 flex-col items-center justify-center text-center p-6 bg-slate-900">
                      <div className="w-24 h-24 rounded-full bg-[#1797E6]/20 border border-[#1797E6] flex items-center justify-center mb-2">
                        <Terminal className="w-10 h-10 text-[#1797E6]" />
                      </div>
                      <p className="text-sm font-semibold text-white">Ihsan Hilmi Ubaidillah</p>
                      <p className="text-xs text-slate-400">Portrait Image Placeholder</p>
                    </div>

                    {/* Subtle Internal Vignette Layer */}
                    <div className="absolute inset-0 rounded-full bg-radial-gradient from-transparent via-transparent to-slate-950/60 pointer-events-none" />
                  </div>
                </div>
              </motion.div>

              {/* ======================================================== */}
              {/* ORBITING/FLOATING PROGRAMMING ELEMENTS (80% Visual Focus) */}
              {/* ======================================================== */}

              {/* Floating Element 1: C# Code Snippet (Top Left) */}
              <motion.div
                animate={{ y: [-10, 6, -10] }}
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 0.2 }}
                className="absolute -top-4 -left-6 z-20 rounded-xl border border-slate-700/80 bg-slate-900/85 p-3 shadow-xl backdrop-blur-md text-xs font-mono w-48 hidden sm:block"
              >
                <div className="flex items-center gap-1.5 mb-2 pb-1 border-b border-slate-800 text-[10px] text-slate-400">
                  <Code2 className="w-3.5 h-3.5 text-[#1797E6]" />
                  <span>PlayerController.cs</span>
                </div>
                <div className="space-y-0.5 text-[11px]">
                  <p className="text-blue-400">
                    <span className="text-[#1797E6]">void</span> Update()
                  </p>
                  <p className="text-slate-300 pl-2">
                    HandleMovement();
                  </p>
                  <p className="text-emerald-400 pl-2">
                    // AI State Check
                  </p>
                </div>
              </motion.div>

              {/* Floating Element 2: Unity Editor Inspector Window (Right Side) */}
              <motion.div
                animate={{ y: [8, -8, 8] }}
                transition={{ duration: 5.5, repeat: Infinity, ease: "easeInOut", delay: 0.5 }}
                className="absolute top-12 -right-8 z-20 rounded-xl border border-slate-700/80 bg-slate-900/85 p-3 shadow-xl backdrop-blur-md text-xs w-44 hidden sm:block"
              >
                <div className="flex items-center justify-between mb-2 pb-1 border-b border-slate-800">
                  <span className="font-semibold text-slate-200 text-[11px] flex items-center gap-1">
                    <Layers className="w-3 h-3 text-[#1797E6]" /> Unity Inspector
                  </span>
                  <span className="w-2 h-2 rounded-full bg-emerald-500" />
                </div>
                <div className="space-y-1 text-[10px] text-slate-400 font-mono">
                  <div className="flex justify-between">
                    <span>Script:</span>
                    <span className="text-slate-200">GameManager</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Frame Rate:</span>
                    <span className="text-emerald-400">60.0 FPS</span>
                  </div>
                  <div className="flex justify-between">
                    <span>State:</span>
                    <span className="text-cyan-400">Executing</span>
                  </div>
                </div>
              </motion.div>

              {/* Floating Element 3: AI Behavior Tree Card (Bottom Left) */}
              <motion.div
                animate={{ y: [-6, 10, -6] }}
                transition={{ duration: 6.2, repeat: Infinity, ease: "easeInOut", delay: 0.8 }}
                className="absolute bottom-6 -left-8 z-20 rounded-xl border border-slate-700/80 bg-slate-900/85 p-3 shadow-xl backdrop-blur-md w-44 hidden sm:block"
              >
                <div className="flex items-center gap-2 mb-1.5">
                  <Cpu className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-semibold text-slate-200">AI Behavior Tree</span>
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-slate-400 bg-slate-950/60 p-1.5 rounded border border-slate-800 font-mono">
                  <span className="text-emerald-400">ROOT</span>
                  <span>➔</span>
                  <span className="text-blue-300">Selector</span>
                  <span>➔</span>
                  <span className="text-amber-400">Chase</span>
                </div>
              </motion.div>

              {/* Floating Element 4: Git & Cloud Status (Bottom Right) */}
              <motion.div
                animate={{ y: [6, -10, 6] }}
                transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut", delay: 1 }}
                className="absolute -bottom-2 right-4 z-20 rounded-xl border border-slate-700/80 bg-slate-900/85 px-3 py-2 shadow-xl backdrop-blur-md flex items-center gap-2.5 text-xs text-slate-300"
              >
                <GitBranch className="w-4 h-4 text-[#1797E6]" />
                <div className="font-mono text-[10px]">
                  <p className="font-semibold text-slate-200">main branch</p>
                  <p className="text-slate-400">3D Mechanics Pushed</p>
                </div>
                <Database className="w-3.5 h-3.5 text-amber-400 ml-1" />
              </motion.div>

              {/* ======================================================== */}
              {/* COMPLEMENTARY 3D ART ELEMENTS (20% Secondary Focus)      */}
              {/* ======================================================== */}

              {/* Floating 3D Blender Wireframe Sphere/Cube Preview Badge */}
              <motion.div
                animate={{ y: [-8, 8, -8], rotate: [0, 5, 0] }}
                transition={{ duration: 7, repeat: Infinity, ease: "easeInOut", delay: 1.2 }}
                className="absolute top-1/2 -left-12 transform -translate-y-1/2 z-10 rounded-lg border border-slate-800 bg-slate-950/70 p-2 backdrop-blur-sm hidden md:flex items-center gap-2"
              >
                <div className="p-1.5 rounded bg-amber-500/10 border border-amber-500/30">
                  <Boxes className="w-4 h-4 text-amber-400" />
                </div>
                <div className="text-[10px] font-mono text-slate-400 pr-1">
                  <p className="text-slate-200 font-medium">Blender Asset</p>
                  <p>Low-Poly Mesh</p>
                </div>
              </motion.div>

            </motion.div>
          </div>
        </motion.div>

        {/* ========================================== */}
        {/* BOTTOM EXTRA FLOATING CARDS GRID          */}
        {/* ========================================== */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9, duration: 0.8 }}
          className="mt-16 pt-8 border-t border-slate-800/60 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-3 w-full"
        >
          {floatingBadges.map((badge, idx) => {
            const IconComponent = badge.icon;
            return (
              <motion.div
                key={idx}
                whileHover={{ y: -4, transition: { duration: 0.2 } }}
                className="flex items-center gap-2 rounded-xl border border-slate-800/80 bg-slate-900/40 p-2.5 text-slate-300 backdrop-blur-md transition-all duration-300 hover:border-[#1797E6]/40 hover:bg-slate-800/50 hover:text-white"
              >
                <IconComponent className="w-4 h-4 text-[#1797E6] shrink-0" />
                <span className="text-xs font-medium truncate">{badge.title}</span>
              </motion.div>
            );
          })}
        </motion.div>
      </div>

      {/* ========================================== */}
      {/* SCROLL DOWN INDICATOR                     */}
      {/* ========================================== */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.2, duration: 1 }}
        className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-slate-500 text-xs font-mono pointer-events-none"
      >
        <span>SCROLL DOWN</span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
          className="w-1.5 h-3 rounded-full border border-slate-600 flex justify-center pt-0.5"
        >
          <div className="w-0.5 h-1 bg-[#1797E6] rounded-full" />
        </motion.div>
      </motion.div>
    </section>
  );
}