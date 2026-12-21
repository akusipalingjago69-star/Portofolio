'use client';

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useInView } from 'framer-motion';
import { 
  Gamepad2, Code2, Sparkles, ArrowUpRight, FolderGit2, Search, Filter,
  X, ExternalLink, Award, Play, ChevronRight, Layers, Cpu, ShieldCheck,
  Terminal, Boxes, CheckCircle2, ChevronDown, Maximize2, CpuIcon, Binary,
  BrainCircuit, HardDrive, Database, Monitor, Flame, Star, Clock, Trophy,
  Compass, ArrowRight, Zap, RefreshCw, Eye
} from 'lucide-react';
import { Project, SystemShowcase, TimelineItem } from '@/types/portfolio';

// ================= DUMMY DATA SAMPLES =================
const SAMPLE_PROJECTS: Project[] = [
  {
    id: 'nekoten',
    title: 'Nekoten 3D Platformer',
    category: 'Games',
    status: 'Released',
    description: 'Sebuah game 3D platformer dengan kontrol responsif, sistem fisika kustom, dan mekanisme AI musuh yang kompleks berbasis State Machine.',
    longDescription: 'Nekoten dikembangkan menggunakan Unity 3D dan C#. Proyek ini mengintegrasikan kustomisasi controller fisika, pergerakan dinamis, serta optimasi visual performa tinggi.',
    technologies: ['Unity', 'C#', 'Blender', 'Cinemachine', 'HLSL Shaders'],
    role: 'Lead Game Programmer & 3D Artist',
    period: 'Nov 2025 - Feb 2026',
    imageUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=1200',
    videoUrl: 'https://assets.mixkit.co/videos/preview/mixkit-game-animation-of-a-character-running-42991-large.mp4',
    projectUrl: 'https://github.com/IhsanHU-coder/Nekoten',
    githubUrl: 'https://github.com/IhsanHU-coder/Nekoten.git',
    isFavorite: true,
    overview: 'Nekoten adalah eksplorasi mendalam arsitektur pemrograman game 3D, memadukan matematika vektor tingkat lanjut untuk fisika pergerakan dan AI adaptif.',
    challenges: ['Optimasi Draw Calls saat objek render sangat banyak', 'Mencegah jittering pada kamera Cinemachine'],
    solutions: ['Implementasi Occlusion Culling & GPU Instancing', 'Kustomisasi LateUpdate & Interpolasi Fisika Rigidbody'],
    architecture: 'ScriptableObject Driven Architecture + Finite State Machine (FSM)',
    systems: ['Modular Player Movement', 'Dynamic Camera Controller', 'Inventory & Collectibles'],
    highlights: ['Calculated Physics Trajectory', 'Zero-allocation Garbage Collection Loop'],
    optimization: ['LOD Grouping', 'Texture Compression (ASTC/DXT5)', 'Object Pooling System'],
    gallery: [
      'https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=1000',
      'https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=1000'
    ],
    lessonsLearned: ['Arsitektur berorientasi data jauh lebih mudah discaled dibanding Monobehaviour kaku.', 'Pentingnya Profiler Unity dalam melacak Memory Leak.'],
    futureImprovements: ['Menambahkan Mode Multiplayer Co-op via Mirror Netcode', 'Procedural Level Generation']
  },
  {
    id: 'transparent-window',
    title: 'Unity Desktop Overlay App',
    category: 'Experiments',
    status: 'Completed',
    description: 'Aplikasi desktop interaktif berbasis Unity yang berjalan tanpa border dan latar belakang transparan menggunakan Windows API (User32.dll).',
    technologies: ['Unity', 'C#', 'Win32 API', 'P/Invoke'],
    role: 'Systems Programmer',
    period: 'Jan 2026',
    imageUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80&w=1200',
    githubUrl: 'https://github.com/IhsanHU-coder',
    isFavorite: true,
  },
  {
    id: 'kewirausahaan-hijau',
    title: 'Green Eco Interactive 3D Showcase',
    category: '3D Art',
    status: 'Completed',
    description: 'Visualisasi 3D interaktif untuk kampanye Kewirausahaan Hijau, menggabungkan model low-poly Blender dan lighting Unity.',
    technologies: ['Blender', 'Unity', 'URP', 'Shader Graph'],
    role: '3D Generalist & Web Integrator',
    period: 'Jul 2025',
    imageUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&q=80&w=1200',
    isFavorite: false,
  }
];

const PROGRAMMING_SYSTEMS: SystemShowcase[] = [
  {
    id: 'player-controller',
    title: 'Player Controller (Physics-based)',
    iconName: 'Gamepad2',
    description: 'Sistem penggerak karakter 3D berbasis fisika presisi tinggi dengan mekanik Slope Alignment & Variable Jump Height.',
    technologies: ['C#', 'Unity Rigidbody', 'Vector Math'],
    codeSnippet: `public void ProcessMovement(Vector2 input) {
  Vector3 targetVelocity = new Vector3(input.x, 0, input.y) * moveSpeed;
  Vector3 velocityChange = targetVelocity - rb.velocity;
  velocityChange.x = Mathf.Clamp(velocityChange.x, -maxAccel, maxAccel);
  velocityChange.z = Mathf.Clamp(velocityChange.z, -maxAccel, maxAccel);
  rb.AddForce(velocityChange, ForceMode.VelocityChange);
}`,
    features: ['Raycast Ground Check', 'Custom Gravity Curve', 'Slope Compensation']
  },
  {
    id: 'fsm-ai',
    title: 'Finite State Machine (Enemy AI)',
    iconName: 'BrainCircuit',
    description: 'Sistem kecerdasan buatan modular yang memisahkan Logic State (Patrol, Chase, Attack) menggunakan Interface C#.',
    technologies: ['C#', 'Polymorphism', 'NavMesh'],
    codeSnippet: `public class EnemyBrain : MonoBehaviour {
  private IState currentState;
  public void ChangeState(IState newState) {
    currentState?.ExitState(this);
    currentState = newState;
    currentState?.EnterState(this);
  }
}`,
    features: ['Zero Heap Allocation on Switch', 'Vision Cone Raycasting', 'Aggro System']
  },
  {
    id: 'save-load',
    title: 'JSON Save & Load System',
    iconName: 'HardDrive',
    description: 'Sistem penyimpanan data game terenkripsi AES-256 berbasis JSON dengan skema Auto-save & Multi-slot.',
    technologies: ['C# Serialization', 'AES Encryption', 'File IO'],
    codeSnippet: `public static void SaveData<T>(string key, T data) {
  string json = JsonUtility.ToJson(data);
  byte[] encrypted = EncryptBytes(Encoding.UTF8.GetBytes(json));
  File.WriteAllBytes(GetPath(key), encrypted);
}`,
    features: ['Threaded IO Operation', 'Schema Version Fallback', 'Data Tamper Protection']
  }
];

const TIMELINE_DATA: TimelineItem[] = [
  {
    id: 't1',
    role: 'Unity Game Programmer & Developer',
    organization: 'Independent / Personal Projects',
    period: '2025 - Sekarang',
    type: 'Personal',
    description: 'Mengembangkan sistem gameplay 3D modular, optimasi performa GPU/CPU, serta eksplorasi C# Design Patterns di Unity.',
    technologies: ['Unity', 'C#', 'Shader Graph', 'Blender', 'Git'],
    achievements: ['Selesai membuat framework dasar 3D Platformer "Nekoten"', 'Membuat sistem Transparent Overlay untuk Desktop App']
  },
  {
    id: 't2',
    role: '3D Asset Creator & Generalist',
    organization: 'Project Kewirausahaan Hijau',
    period: '2025',
    type: 'School Project',
    description: 'Merancang aset 3D ramah lingkungan berbasis low-poly di Blender, mengoptimalkan UV Unwrapping dan Texture Atlas untuk real-time rendering.',
    technologies: ['Blender', 'Substance Painter', 'Unity URP'],
    achievements: ['Mencapai 60 FPS stabil pada mobile target lewat optimasi polycount']
  }
];

const WORKFLOW_STAGES = [
  { stage: '01', name: 'Research', desc: 'Menganalisis matematika mekanik, arsitektur data, dan inspirasi game.' },
  { stage: '02', name: 'Planning', desc: 'Merancang Class Diagram, Flowchart AI, & ScriptableObject structure.' },
  { stage: '03', name: 'Game Design', desc: 'Prototyping greybox level di Unity & permodelan awal di Blender.' },
  { stage: '04', name: 'Programming', desc: 'Menulis C# modular, FSM, UI Controllers, dan integrasi input.' },
  { stage: '05', name: 'Testing', desc: 'Profil memori, pelacakan garbage collection loop, dan debugging.' },
  { stage: '06', name: 'Optimization', desc: 'LOD, Occlusion Culling, Texture Compression, dan GPU Instancing.' },
  { stage: '07', name: 'Publishing', desc: 'Build multi-platform (Windows PC / WebGL) dan Git deployment.' }
];

const TECHNOLOGIES = [
  { name: 'Unity', level: 'Expert', desc: 'Core Engine pilihan utama untuk 3D Gameplay System & Physics.', icon: Gamepad2, projectsCount: 6 },
  { name: 'C#', level: 'Advanced', desc: 'Bahasa pemrograman utama untuk logika Game Loop, FSM, & Data Architecture.', icon: Code2, projectsCount: 8 },
  { name: 'Blender', level: 'Intermediate', desc: 'Pemodelan 3D, UV Mapping, Rigging, & Prop Creation.', icon: Boxes, projectsCount: 4 },
  { name: 'Git & GitHub', level: 'Intermediate', desc: 'Version control, branching strategy, dan manajemen repositori.', icon: FolderGit2, projectsCount: 10 },
  { name: 'React / Next.js', level: 'Intermediate', desc: 'Pembangunan web UI interaktif & antarmuka portofolio modern.', icon: Monitor, projectsCount: 3 },
  { name: 'Firebase', level: 'Basic', desc: 'BaaS untuk autentikasi user dan penyimpanan cloud database.', icon: Flame, projectsCount: 2 }
];

// ================= MAIN COMPONENT =================
export default function ProjectsAndExperiencePage() {
  // --- States ---
  const [projects] = useState<Project[]>(SAMPLE_PROJECTS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'favorites'>('newest');
  const [selectedCaseStudy, setSelectedCaseStudy] = useState<Project | null>(null);
  const [hoveredVideo, setHoveredVideo] = useState<string | null>(null);
  const [previewCode, setPreviewCode] = useState<SystemShowcase>(PROGRAMMING_SYSTEMS[0]);

  // Parallax Ref
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll();
  const scaleProgress = useTransform(scrollYProgress, [0, 0.2], [1, 0.95]);

  // Filter & Sorting Logic
  const filteredProjects = projects
    .filter(p => {
      const matchesSearch = p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                            p.technologies.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = selectedCategory === 'All' ? true :
                              selectedCategory === 'Favorites' ? p.isFavorite :
                              p.category === selectedCategory;
      return matchesSearch && matchesCategory;
    })
    .sort((a, b) => {
      if (sortBy === 'favorites') return (b.isFavorite ? 1 : 0) - (a.isFavorite ? 1 : 0);
      return sortBy === 'newest' ? b.id.localeCompare(a.id) : a.id.localeCompare(b.id);
    });

  return (
    <div className="min-h-screen bg-[#05070C] text-[#F8FAFC] relative overflow-hidden font-sans selection:bg-[#1797E6]/30 selection:text-[#1797E6]">
      
      {/* Dynamic Background Ambience */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-[-15%] left-[-10%] w-[60vw] h-[60vw] rounded-full bg-radial from-[#1797E6]/15 via-transparent to-transparent blur-[140px]" />
        <div className="absolute top-[40%] right-[-15%] w-[50vw] h-[50vw] rounded-full bg-radial from-cyan-500/10 via-transparent to-transparent blur-[150px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6 pt-28 pb-24 space-y-32">

        {/* ================= 1. OPENING SECTION (HERO) ================= */}
        <motion.section ref={heroRef} style={{ scale: scaleProgress }} className="text-center space-y-8 relative">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }} className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#1797E6]/10 border border-[#1797E6]/30 text-[#1797E6] text-xs font-semibold uppercase tracking-widest backdrop-blur-md">
            <Sparkles className="w-3.5 h-3.5" /> Interactive Showcase & Engineering Journey
          </motion.div>

          <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.1 }} className="text-4xl sm:text-6xl lg:text-7xl font-black tracking-tight text-white leading-tight">
            Featured Projects & <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#1797E6] via-cyan-400 to-blue-500">Journey</span>
          </motion.h1>

          <motion.p initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.2 }} className="max-w-2xl mx-auto text-slate-300 text-base sm:text-lg leading-relaxed">
            Every project represents a challenge solved, a system designed, and an opportunity to create immersive interactive experiences.
          </motion.p>

          {/* Animated Statistics */}
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.3 }} className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 pt-6">
            {[
              { label: 'Projects Completed', value: '10+' },
              { label: 'Programming Languages', value: '3' },
              { label: 'Technologies Used', value: '8+' },
              { label: 'Years Learning', value: '2+' },
              { label: 'Game Prototypes', value: '15+' },
              { label: 'Hours of Dev', value: '1,200+' }
            ].map((stat, idx) => (
              <div key={idx} className="bg-[#0A0E1A]/80 border border-white/10 rounded-2xl p-4 backdrop-blur-xl hover:border-[#1797E6]/50 transition-all group">
                <p className="text-2xl sm:text-3xl font-extrabold text-white group-hover:text-[#1797E6] transition-colors">{stat.value}</p>
                <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wider mt-1">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </motion.section>

        {/* ================= 2. VISITOR INTERACTION (SEARCH & FILTER) ================= */}
        <section className="space-y-6">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4 bg-[#0A0E1A]/60 p-4 rounded-2xl border border-white/10 backdrop-blur-xl">
            
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Cari proyek, sistem, atau teknologi..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-[#1797E6]"
              />
              {searchQuery && <X className="w-3.5 h-3.5 absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 cursor-pointer" onClick={() => setSearchQuery('')} />}
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap gap-2 w-full md:w-auto">
              {['All', 'Games', '3D Art', 'Experiments', 'Favorites'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all ${selectedCategory === cat ? 'bg-[#1797E6] text-white shadow-[0_0_15px_rgba(23,151,230,0.4)]' : 'bg-white/5 text-slate-400 hover:text-white hover:bg-white/10'}`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {/* Sort Dropdown */}
            <div className="flex items-center gap-2 w-full md:w-auto justify-end">
              <span className="text-xs text-slate-400 font-mono">Sort:</span>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value as any)}
                className="bg-[#05070C] border border-white/10 text-xs text-slate-300 rounded-xl px-3 py-2 focus:outline-none focus:border-[#1797E6]"
              >
                <option value="newest">Terbaru</option>
                <option value="oldest">Terlama</option>
                <option value="favorites">Favorit Utama</option>
              </select>
            </div>

          </div>

          {/* ================= FEATURED PROJECTS LIST ================= */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <AnimatePresence>
              {filteredProjects.map((p, idx) => (
                <ProjectCard 
                  key={p.id} 
                  project={p} 
                  index={idx}
                  hoveredVideo={hoveredVideo}
                  setHoveredVideo={setHoveredVideo}
                  onOpenCaseStudy={() => setSelectedCaseStudy(p)}
                />
              ))}
            </AnimatePresence>
          </div>
        </section>

        {/* ================= 3. PROGRAMMING SHOWCASE (80% FOCUS) ================= */}
        <section className="space-y-12 border-t border-white/10 pt-24">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-400 text-xs font-mono font-semibold">
              <Terminal className="w-3.5 h-3.5" /> Core Expertise: 80% Programming
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Interactive Systems & Architecture</h2>
            <p className="text-slate-400 text-sm max-w-xl mx-auto">Sistem pemrograman C# modular yang dirancang khusus untuk efisiensi game engine Unity.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* System Cards Grid */}
            <div className="lg:col-span-5 space-y-4">
              {PROGRAMMING_SYSTEMS.map((sys) => (
                <div 
                  key={sys.id}
                  onClick={() => setPreviewCode(sys)}
                  className={`p-5 rounded-2xl border cursor-pointer transition-all duration-300 ${previewCode.id === sys.id ? 'bg-[#1797E6]/10 border-[#1797E6] shadow-[0_0_25px_rgba(23,151,230,0.2)]' : 'bg-[#0A0E1A] border-white/10 hover:border-white/30'}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-bold text-white text-base flex items-center gap-2">
                      <Code2 className="w-4 h-4 text-[#1797E6]" /> {sys.title}
                    </h3>
                    <ChevronRight className={`w-4 h-4 text-slate-500 transition-transform ${previewCode.id === sys.id ? 'rotate-90 text-[#1797E6]' : ''}`} />
                  </div>
                  <p className="text-xs text-slate-400 line-clamp-2 leading-relaxed">{sys.description}</p>
                  <div className="flex flex-wrap gap-1.5 mt-3">
                    {sys.technologies.map(t => (
                      <span key={t} className="px-2 py-0.5 rounded bg-white/5 text-[10px] font-mono text-cyan-400">{t}</span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            {/* Live Code Preview Frame */}
            <div className="lg:col-span-7 bg-[#090D16] border border-white/15 rounded-2xl p-6 font-mono relative overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-white/10 text-xs text-slate-400">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full bg-rose-500 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-amber-500 inline-block" />
                  <span className="w-3 h-3 rounded-full bg-emerald-500 inline-block" />
                  <span className="ml-2 font-semibold text-slate-200">{previewCode.title}.cs</span>
                </div>
                <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded text-cyan-400">C# / Unity</span>
              </div>

              <pre className="text-xs text-slate-300 overflow-x-auto leading-relaxed p-2 bg-black/40 rounded-xl border border-white/5">
                <code>{previewCode.codeSnippet}</code>
              </pre>

              <div className="mt-6 pt-4 border-t border-white/10">
                <p className="text-xs font-bold text-white mb-2 uppercase tracking-wider text-[#1797E6]">Key Highlights:</p>
                <div className="flex flex-wrap gap-2">
                  {previewCode.features.map((feat, i) => (
                    <span key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-[11px] text-slate-300 flex items-center gap-1.5">
                      <CheckCircle2 className="w-3 h-3 text-emerald-400" /> {feat}
                    </span>
                  ))}
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ================= 4. EXPERIENCE TIMELINE ================= */}
        <section className="space-y-12 border-t border-white/10 pt-24">
          <div className="text-center space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Experience Timeline</h2>
            <p className="text-slate-400 text-sm max-w-xl mx-auto">Rekap perjalanan pembelajaran, proyek sekolah, dan eksperimen game development.</p>
          </div>

          <div className="relative border-l-2 border-[#1797E6]/30 ml-4 md:ml-32 space-y-12">
            {TIMELINE_DATA.map((item) => (
              <div key={item.id} className="relative pl-8 group">
                {/* Bullet Node */}
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[#05070C] border-2 border-[#1797E6] group-hover:bg-[#1797E6] group-hover:scale-125 transition-all shadow-[0_0_10px_#1797E6]" />

                <div className="bg-[#0A0E1A] border border-white/10 rounded-2xl p-6 backdrop-blur-xl hover:border-[#1797E6]/50 transition-all space-y-3">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#1797E6]/20 text-[#1797E6]">{item.type}</span>
                      <h3 className="text-xl font-bold text-white mt-2">{item.role}</h3>
                      <p className="text-xs text-slate-400">{item.organization}</p>
                    </div>
                    <span className="text-xs font-mono text-cyan-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">{item.period}</span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>

                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <p className="text-[11px] font-semibold text-slate-400">Pencapaian Utama:</p>
                    <ul className="list-disc list-inside space-y-1 text-xs text-slate-300">
                      {item.achievements.map((ach, i) => <li key={i}>{ach}</li>)}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* ================= 5. DEVELOPMENT WORKFLOW ================= */}
        <section className="space-y-12 border-t border-white/10 pt-24">
          <div className="text-center space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Development Workflow</h2>
            <p className="text-slate-400 text-sm max-w-xl mx-auto">Tahapan terstruktur yang saya terapkan dalam setiapsiklus pengembangan game.</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {WORKFLOW_STAGES.map((wf) => (
              <div key={wf.stage} className="bg-[#0A0E1A] border border-white/10 rounded-2xl p-5 hover:border-[#1797E6]/50 transition-all group relative overflow-hidden">
                <span className="text-4xl font-black text-white/5 group-hover:text-[#1797E6]/20 transition-colors absolute top-2 right-3">{wf.stage}</span>
                <p className="text-sm font-bold text-white mb-2 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#1797E6]" /> {wf.name}
                </p>
                <p className="text-xs text-slate-400 leading-relaxed">{wf.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* ================= 6. TECHNOLOGIES FLOATING CARDS ================= */}
        <section className="space-y-12 border-t border-white/10 pt-24">
          <div className="text-center space-y-3">
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white">Technologies & Tools</h2>
            <p className="text-slate-400 text-sm">Tech-stack utama yang saya gunakan sehari-hari.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {TECHNOLOGIES.map((tech) => {
              const IconComp = tech.icon;
              return (
                <div key={tech.name} className="bg-[#0A0E1A] border border-white/10 rounded-2xl p-6 hover:border-[#1797E6]/50 hover:shadow-[0_0_20px_rgba(23,151,230,0.15)] transition-all flex items-start gap-4">
                  <div className="p-3 bg-[#1797E6]/10 border border-[#1797E6]/30 rounded-xl text-[#1797E6]">
                    <IconComp className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-white text-base">{tech.name}</h3>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-cyan-400 font-mono">{tech.level}</span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{tech.desc}</p>
                    <p className="text-[11px] text-[#1797E6] font-semibold mt-2">{tech.projectsCount}+ Proyek Terkait</p>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

      </div>

      {/* ================= 7. FULLSCREEN CASE STUDY MODAL ================= */}
      <AnimatePresence>
        {selectedCaseStudy && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-[#05070C]/95 backdrop-blur-2xl overflow-y-auto p-6 sm:p-12">
            <div className="max-w-5xl mx-auto space-y-12 relative">
              
              <button onClick={() => setSelectedCaseStudy(null)} className="fixed top-8 right-8 p-3 bg-white/10 hover:bg-white/20 rounded-full text-white transition-all z-50">
                <X className="w-6 h-6" />
              </button>

              {/* Case Study Header */}
              <div className="space-y-4 pt-12">
                <span className="px-3 py-1 bg-[#1797E6]/20 text-[#1797E6] border border-[#1797E6]/40 rounded-full text-xs font-semibold uppercase">{selectedCaseStudy.category}</span>
                <h1 className="text-4xl sm:text-6xl font-black text-white">{selectedCaseStudy.title}</h1>
                <p className="text-slate-300 text-base leading-relaxed">{selectedCaseStudy.longDescription || selectedCaseStudy.description}</p>
              </div>

              {/* Case Study Banner / Video */}
              <div className="rounded-3xl overflow-hidden border border-white/20 shadow-2xl aspect-video relative bg-slate-900">
                <img src={selectedCaseStudy.imageUrl} alt={selectedCaseStudy.title} className="w-full h-full object-cover" />
              </div>

              {/* Technical Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-[#0A0E1A] p-6 rounded-2xl border border-white/10 space-y-3">
                  <h3 className="font-bold text-white text-lg flex items-center gap-2"><Zap className="text-amber-400 w-5 h-5"/> Tantangan Teknikal</h3>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-2">
                    {selectedCaseStudy.challenges?.map((c, i) => <li key={i}>{c}</li>) || <li>Optimasi performa & manajemen memori</li>}
                  </ul>
                </div>
                <div className="bg-[#0A0E1A] p-6 rounded-2xl border border-white/10 space-y-3">
                  <h3 className="font-bold text-white text-lg flex items-center gap-2"><CheckCircle2 className="text-emerald-400 w-5 h-5"/> Solusi Arsitektur</h3>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-2">
                    {selectedCaseStudy.solutions?.map((s, i) => <li key={i}>{s}</li>) || <li>Penerapan ScriptableObject & Object Pooling</li>}
                  </ul>
                </div>
              </div>

              {/* Lessons Learned */}
              {selectedCaseStudy.lessonsLearned && (
                <div className="bg-[#0A0E1A] p-6 rounded-2xl border border-white/10 space-y-3">
                  <h3 className="font-bold text-white text-lg flex items-center gap-2"><Compass className="text-[#1797E6] w-5 h-5"/> Lessons Learned</h3>
                  <ul className="list-disc list-inside text-xs text-slate-300 space-y-1">
                    {selectedCaseStudy.lessonsLearned.map((l, i) => <li key={i}>{l}</li>)}
                  </ul>
                </div>
              )}

            </div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

// ================= PROJECT CARD COMPONENT WITH TILT & VIDEO PREVIEW =================
function ProjectCard({ project, index, hoveredVideo, setHoveredVideo, onOpenCaseStudy }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: index * 0.1 }}
      onMouseEnter={() => setHoveredVideo(project.id)}
      onMouseLeave={() => setHoveredVideo(null)}
      className="group relative bg-[#0A0E1A] border border-white/10 rounded-3xl overflow-hidden hover:border-[#1797E6]/60 transition-all duration-500 flex flex-col justify-between hover:shadow-[0_0_30px_rgba(23,151,230,0.15)]"
    >
      <div>
        {/* Screenshot / Video Preview */}
        <div className="relative h-64 overflow-hidden bg-slate-900 border-b border-white/10">
          {hoveredVideo === project.id && project.videoUrl ? (
            <video src={project.videoUrl} autoPlay loop muted className="w-full h-full object-cover" />
          ) : (
            <img src={project.imageUrl} alt={project.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
          )}
          <div className="absolute top-4 left-4 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white border border-white/20">
            {project.category}
          </div>
        </div>

        {/* Card Body */}
        <div className="p-6 space-y-4">
          <h3 className="text-2xl font-bold text-white group-hover:text-[#1797E6] transition-colors">{project.title}</h3>
          <p className="text-xs text-slate-300 line-clamp-3 leading-relaxed">{project.description}</p>
          
          <div className="flex flex-wrap gap-1.5 pt-2">
            {project.technologies.map((t: string) => (
              <span key={t} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-cyan-400">{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Card Actions */}
      <div className="p-6 pt-0 flex gap-3">
        <button onClick={onOpenCaseStudy} className="flex-1 py-3 bg-[#1797E6] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-md">
          <Eye className="w-4 h-4" /> View Case Study
        </button>
        {project.githubUrl && (
          <a href={project.githubUrl} target="_blank" rel="noreferrer" className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/10 transition-all">
            <FolderGit2 className="w-4 h-4" />
          </a>
        )}
      </div>
    </motion.div>
  );
}