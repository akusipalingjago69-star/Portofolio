'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award, ExternalLink, ShieldCheck, ChevronLeft, ChevronRight } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import type { Certificate } from '../../../types/portfolio';

export function CertificateShowcase() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Drag variables
  const [dragStartX, setDragStartX] = useState<number>(0);

  const fetchCertificates = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('certificates')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (!error && data) {
      setCertificates(data as Certificate[]);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchCertificates();

    // Realtime Supabase Subscription
    const channel = supabase
      .channel('certificates-showcase-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'certificates' },
        () => fetchCertificates()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, []);

  // Auto Scroll Engine (5s delay, 3s slide transition)
  useEffect(() => {
    if (certificates.length <= 1) return;

    if (!isInteracting) {
      autoPlayTimerRef.current = setTimeout(() => {
        setActiveIndex((prev) => (prev + 1) % certificates.length);
      }, 5000);
    }

    return () => {
      if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
    };
  }, [activeIndex, isInteracting, certificates.length]);

  const handleUserInteraction = () => {
    setIsInteracting(true);
    if (autoPlayTimerRef.current) clearTimeout(autoPlayTimerRef.current);
    setTimeout(() => {
      setIsInteracting(false);
    }, 5000);
  };

  const handleNext = () => {
    handleUserInteraction();
    setActiveIndex((prev) => (prev + 1) % certificates.length);
  };

  const handlePrev = () => {
    handleUserInteraction();
    setActiveIndex((prev) => (prev - 1 + certificates.length) % certificates.length);
  };

  // Calculate position offsets for infinite loop view logic
  const getCardStyle = (index: number) => {
    const total = certificates.length;
    let diff = (index - activeIndex) % total;
    
    // Normalize diff for infinite looping
    if (diff > total / 2) diff -= total;
    if (diff < -total / 2) diff += total;

    // Apple Cover Flow / Vision Pro style 3D Math
    if (diff === 0) {
      // CENTER
      return { scale: 1, rotateY: 0, opacity: 1, filter: 'blur(0px)', zIndex: 30, x: '0%' };
    } else if (diff === 1 || diff === -(total - 1)) {
      // ADJACENT RIGHT
      return { scale: 0.88, rotateY: -18, opacity: 0.75, filter: 'blur(0px)', zIndex: 20, x: '60%' };
    } else if (diff === -1 || diff === total - 1) {
      // ADJACENT LEFT
      return { scale: 0.88, rotateY: 18, opacity: 0.75, filter: 'blur(0px)', zIndex: 20, x: '-60%' };
    } else if (diff === 2 || diff === -(total - 2)) {
      // OUTER RIGHT
      return { scale: 0.72, rotateY: -28, opacity: 0.45, filter: 'blur(2px)', zIndex: 10, x: '95%' };
    } else if (diff === -2 || diff === total - 2) {
      // OUTER LEFT
      return { scale: 0.72, rotateY: 28, opacity: 0.45, filter: 'blur(2px)', zIndex: 10, x: '-95%' };
    } else if (diff > 2) {
      // FAR RIGHT
      return { scale: 0.60, rotateY: -35, opacity: 0, filter: 'blur(6px)', zIndex: 5, x: `${95 + (diff - 2) * 20}%` };
    } else {
      // FAR LEFT
      return { scale: 0.60, rotateY: 35, opacity: 0, filter: 'blur(6px)', zIndex: 5, x: `${-95 + (diff + 2) * 20}%` };
    }
  };

  if (loading) {
    return (
      <div className="py-32 flex flex-col items-center justify-center space-y-4">
        <motion.div 
          animate={{ rotate: 360 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 rounded-full border-2 border-dashed border-[#1797E6]" 
        />
        <p className="text-xs font-mono text-slate-400">Loading premium credentials...</p>
      </div>
    );
  }

  // EMPTY STATE
  if (certificates.length === 0) {
    return (
      <section id="certificates" className="max-w-7xl mx-auto px-6 py-32 border-t border-white/10 relative z-10 text-center space-y-6">
        <div className="w-24 h-24 mx-auto rounded-3xl bg-white/[0.02] border border-white/5 flex items-center justify-center text-[#1797E6] shadow-[0_0_50px_rgba(23,151,230,0.1)] backdrop-blur-xl">
          <Award className="w-10 h-10" />
        </div>
        <div className="space-y-3">
          <h3 className="text-3xl font-black text-white tracking-tight">No Certificates Yet</h3>
          <p className="text-slate-400 text-sm max-w-md mx-auto leading-relaxed">
            Certificates will appear dynamically in a 3D interactive showcase when added from the admin console.
          </p>
        </div>
        <a
          href="#projects"
          className="inline-flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-2xl text-sm font-semibold transition-all hover:scale-105"
        >
          Explore Projects
        </a>
      </section>
    );
  }

  const currentCert = certificates[activeIndex];

  return (
    <section
      id="certificates"
      className="relative w-full max-w-full mx-auto py-32 border-t border-white/10 z-10 space-y-20 overflow-hidden"
    >
      {/* Background Layers */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Core premium dark base */}
        <div className="absolute inset-0 bg-[#02040A]" />
        
        {/* Subtle top ambient glow */}
        <div className="absolute top-[-20%] left-1/2 -translate-x-1/2 w-[80vw] h-[500px] bg-[#1797E6] opacity-[0.03] blur-[120px] rounded-[100%]" />
        
        {/* Minimal grid pattern fading out */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_20%,#000_10%,transparent_100%)]" />
        
        {/* Fine Noise Texture */}
        <div className="absolute inset-0 opacity-[0.03] mix-blend-overlay pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 256 256\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
      </div>

      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 text-center space-y-4 relative z-10">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-black/40 border border-white/10 text-[#1797E6] text-xs font-mono font-bold tracking-wider backdrop-blur-md shadow-xl">
          <Award className="w-3.5 h-3.5" /> VERIFIED CREDENTIALS
        </div>
        <h2 className="text-5xl sm:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white to-white/60 tracking-tight pb-2">
          Interactive Showcase
        </h2>
        <p className="text-slate-400 text-sm max-w-xl mx-auto">
          Swipe through all my certifications and licenses.
        </p>
      </div>

      {/* 3D Carousel Stage */}
      <div className="relative max-w-[1400px] mx-auto w-full">
        <div
          className="relative w-full h-[380px] sm:h-[460px] flex items-center justify-center select-none cursor-grab active:cursor-grabbing perspective-[1200px]"
          style={{ perspective: '1200px' }}
          onTouchStart={(e) => { setDragStartX(e.touches[0].clientX); handleUserInteraction(); }}
          onTouchEnd={(e) => {
            const endX = e.changedTouches[0].clientX;
            if (dragStartX - endX > 50) handleNext();
            if (endX - dragStartX > 50) handlePrev();
          }}
          onMouseDown={(e) => { setDragStartX(e.clientX); handleUserInteraction(); }}
          onMouseUp={(e) => {
            const endX = e.clientX;
            if (dragStartX - endX > 50) handleNext();
            if (endX - dragStartX > 50) handlePrev();
          }}
        >
          {certificates.map((cert, index) => {
            const style = getCardStyle(index);
            const isCenter = index === activeIndex;

            return (
              <motion.div
                key={cert.id}
                onClick={() => { handleUserInteraction(); setActiveIndex(index); }}
                animate={{
                  x: style.x,
                  scale: style.scale,
                  rotateY: style.rotateY,
                  opacity: style.opacity,
                  filter: style.filter,
                  y: isCenter ? 0 : 0
                }}
                whileHover={!isCenter ? { y: -10, scale: style.scale * 1.05 } : {}}
                transition={{ type: "spring", stiffness: 200, damping: 25, mass: 1 }}
                style={{ zIndex: style.zIndex }}
                className="absolute w-[280px] sm:w-[400px] aspect-[4/3] rounded-[24px] overflow-hidden border border-white/10 bg-[#0A0E1A]/90 backdrop-blur-2xl shadow-[0_30px_60px_rgba(0,0,0,0.6)] group"
              >
                <div className="relative w-full h-full p-5 flex flex-col justify-between overflow-hidden">
                  {/* Certificate Background Image */}
                  <img
                    src={cert.certificate_image}
                    alt={cert.title}
                    className={`absolute inset-0 w-full h-full object-cover transition-transform duration-1000 ease-out ${isCenter ? 'group-hover:scale-105 opacity-90' : 'opacity-60'}`}
                  />

                  {/* Glass Overlays */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#030508] via-[#030508]/50 to-transparent" />
                  <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-[1px]" />
                  <div className={`absolute inset-0 bg-cyan-500/5 transition-opacity duration-500 ${isCenter ? 'opacity-100' : 'opacity-0'}`} />

                  {/* Top Badge Info */}
                  <div className="relative z-10 flex justify-between items-start">
                    <div className="px-3 py-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-2 shadow-lg">
                      {cert.issuer_logo ? (
                        <img src={cert.issuer_logo} alt={cert.issuer} className="w-5 h-5 object-contain" />
                      ) : (
                        <Award className="w-5 h-5 text-[#1797E6]" />
                      )}
                      <span className="text-[10px] font-bold text-white uppercase tracking-wider">{cert.issuer}</span>
                    </div>

                    <div className="px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold tracking-wider flex items-center gap-1 backdrop-blur-md shadow-lg">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      <span>VERIFIED</span>
                    </div>
                  </div>

                  {/* Bottom Card Title */}
                  <div className="relative z-10 space-y-1.5">
                    <h3 className="text-lg sm:text-xl font-black text-white line-clamp-2 leading-tight drop-shadow-lg">
                      {cert.title}
                    </h3>
                    <p className="text-[11px] text-cyan-400 font-mono font-semibold tracking-wide">
                      {cert.issue_date
                        ? new Date(cert.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })
                        : cert.date || ''}
                    </p>
                  </div>

                  {/* Active Glow Border */}
                  <AnimatePresence>
                    {isCenter && (
                      <motion.div 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="absolute inset-0 rounded-[24px] border border-[#1797E6]/50 shadow-[inset_0_0_30px_rgba(23,151,230,0.3)] pointer-events-none" 
                      />
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Carousel Navigation Buttons */}
        <div className="absolute top-1/2 -translate-y-1/2 left-4 sm:left-12 z-40 hidden sm:block">
          <button
            onClick={handlePrev}
            className="p-4 rounded-full bg-black/40 hover:bg-[#1797E6] text-white border border-white/10 hover:border-[#1797E6] transition-all backdrop-blur-xl shadow-2xl hover:scale-110 active:scale-95 group"
          >
            <ChevronLeft className="w-6 h-6 group-hover:-translate-x-0.5 transition-transform" />
          </button>
        </div>
        <div className="absolute top-1/2 -translate-y-1/2 right-4 sm:right-12 z-40 hidden sm:block">
          <button
            onClick={handleNext}
            className="p-4 rounded-full bg-black/40 hover:bg-[#1797E6] text-white border border-white/10 hover:border-[#1797E6] transition-all backdrop-blur-xl shadow-2xl hover:scale-110 active:scale-95 group"
          >
            <ChevronRight className="w-6 h-6 group-hover:translate-x-0.5 transition-transform" />
          </button>
        </div>
      </div>

      {/* Dot Indicators */}
      {certificates.length > 1 && (
        <div className="flex justify-center gap-2.5 relative z-10 pt-4">
          {certificates.map((_, i) => (
            <button
              key={i}
              onClick={() => { handleUserInteraction(); setActiveIndex(i); }}
              className={`rounded-full transition-all duration-500 ease-out ${
                i === activeIndex
                  ? 'w-8 h-2 bg-gradient-to-r from-[#1797E6] to-cyan-400 shadow-[0_0_10px_rgba(23,151,230,0.5)]'
                  : 'w-2 h-2 bg-white/20 hover:bg-white/50'
              }`}
            />
          ))}
        </div>
      )}

      {/* Selected Certificate Detail Panel */}
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <AnimatePresence mode="wait">
          {currentCert && (
            <motion.div
              key={currentCert.id}
              initial={{ opacity: 0, y: 30, filter: 'blur(10px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -30, filter: 'blur(10px)' }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              className="bg-[#0A0E1A]/80 border border-white/10 rounded-[32px] p-6 sm:p-10 backdrop-blur-3xl shadow-[0_30px_60px_rgba(0,0,0,0.5)] overflow-hidden relative"
            >
              <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-[#1797E6]/10 blur-[100px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/3" />
              
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                {/* Left Meta Column */}
                <div className="lg:col-span-7 space-y-8 relative z-10">
                  <div className="space-y-4">
                    <span className="inline-block px-3 py-1 bg-white/5 border border-white/10 rounded-lg text-[11px] font-mono text-[#1797E6] tracking-widest uppercase">
                      {currentCert.category || 'Certification'}
                    </span>
                    <h3 className="text-3xl sm:text-4xl font-black text-white leading-tight tracking-tight">
                      {currentCert.title}
                    </h3>
                    <p className="text-sm text-slate-400 flex items-center gap-2">
                      <span className="w-8 h-[1px] bg-white/20" />
                      Issued by <span className="text-white font-bold">{currentCert.issuer}</span>
                    </p>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 p-6 rounded-2xl bg-black/40 border border-white/5">
                    <div className="space-y-1.5">
                      <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Issue Date</p>
                      <p className="text-sm font-semibold text-white">
                        {currentCert.issue_date
                          ? new Date(currentCert.issue_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })
                          : currentCert.date || '—'}
                      </p>
                    </div>

                    {currentCert.expiry_date && (
                      <div className="space-y-1.5">
                        <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Expiry Date</p>
                        <p className="text-sm font-semibold text-white">
                          {new Date(currentCert.expiry_date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                    )}

                    {currentCert.credential_id && (
                      <div className="space-y-1.5 col-span-2 sm:col-span-1">
                        <p className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">Credential ID</p>
                        <p className="text-xs font-mono text-cyan-400 break-all bg-cyan-400/10 px-2 py-1 rounded inline-block">
                          {currentCert.credential_id}
                        </p>
                      </div>
                    )}
                  </div>

                  {currentCert.description && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-500 font-mono uppercase tracking-wider">Description</p>
                      <p className="text-sm text-slate-300 leading-relaxed max-w-2xl">
                        {currentCert.description}
                      </p>
                    </div>
                  )}

                  {currentCert.skills && currentCert.skills.length > 0 && (
                    <div className="space-y-3">
                      <p className="text-[11px] text-slate-500 font-mono uppercase tracking-wider">Skills Verified</p>
                      <div className="flex flex-wrap gap-2">
                        {currentCert.skills.map((skill, idx) => (
                          <span
                            key={idx}
                            className="px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-slate-200 hover:bg-[#1797E6]/20 hover:border-[#1797E6]/40 hover:text-cyan-300 transition-colors cursor-default"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {currentCert.credential_url && (
                    <div className="pt-4">
                      <a
                        href={currentCert.credential_url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-[#1797E6] to-[#3BA9F4] hover:from-[#3BA9F4] hover:to-[#1797E6] text-white rounded-xl text-sm font-bold shadow-lg shadow-[#1797E6]/25 transition-all hover:scale-105 active:scale-95 group"
                      >
                        <ExternalLink className="w-4 h-4 group-hover:rotate-12 transition-transform" /> 
                        Verify Credential
                      </a>
                    </div>
                  )}
                </div>

                {/* Right Image Column (Desktop Only) */}
                <div className="hidden lg:block lg:col-span-5 relative">
                  <div className="absolute inset-0 bg-gradient-to-tr from-[#1797E6]/20 to-transparent blur-3xl rounded-full" />
                  <div className="relative w-full aspect-[4/3] rounded-[24px] overflow-hidden border border-white/10 shadow-2xl bg-black/40 group">
                    <img 
                      src={currentCert.certificate_image} 
                      alt={currentCert.title} 
                      className="w-full h-full object-cover opacity-90 group-hover:scale-105 transition-transform duration-1000 ease-out"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
