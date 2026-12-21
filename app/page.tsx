'use client';


import * as LucideIcons from 'lucide-react';
import React, { useState, useEffect,useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Gamepad2, Code2, Sparkles, ArrowUpRight, FolderGit2,
  Lock, Trash2, LayoutDashboard, X, ExternalLink, Award, Upload, Plus, UserCheck,
  Terminal, Layers, Cpu, ShieldCheck, ChevronDown, Binary,
  BrainCircuit, HardDrive, Eye, CheckCircle2,
  Database, RefreshCw, Volume2, Monitor, Gauge, Box, Palette, Image as ImageIcon,
  Send, Download, Mail, FileCode2, GitBranch, Globe,
  Activity, Clock, Layers3, Flame, Bell, User, LogOut, Edit3, MessageSquare, Briefcase, MapPin, Wrench
} from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { ProjectForm } from '@/components/ProjectForm';
import { CertificateShowcase } from '@/components/portfolio/sections/CertificateShowcase';
import { AdminCertificateEditor } from '@/components/portfolio/sections/AdminCertificateEditor';
import { MouseProvider } from '@/components/portfolio/ui/MouseProvider';
import { CursorSpotlight } from '@/components/portfolio/ui/CursorSpotlight';
import { MagneticHover } from '@/components/portfolio/ui/MagneticHover';
import { TiltCard } from '@/components/portfolio/ui/TiltCard';
import { FloatingElement } from '@/components/portfolio/ui/FloatingElement';
import type { Project, Certificate, Message } from '../types/portfolio';

const renderTechIcon = (iconName?: string) => {
  if (!iconName) return <Wrench className="w-6 h-6" />;

  if (iconName.startsWith('http://') || iconName.startsWith('https://')) {
    return <img src={iconName} alt="Icon" className="w-6 h-6 object-contain" />;
  }

  const FoundIcon = (LucideIcons as Record<string, any>)[iconName];
  if (FoundIcon) {
    return <FoundIcon className="w-6 h-6" />;
  }

  return <Wrench className="w-6 h-6" />;
};

// ================= BRAND ICONS =================
const GithubIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
  </svg>
);

const LinkedinIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M19 3a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14m-.5 15.5v-5.3a3.26 3.26 0 0 0-3.26-3.26c-.85 0-1.84.52-2.28 1.3v-1.11h-2.79v8.37h2.79v-4.93c0-.77.62-1.4 1.39-1.4a1.4 1.4 0 0 1 1.4 1.4v4.93h2.75M6.88 8.56a1.68 1.68 0 0 0 1.68-1.68c0-.93-.75-1.69-1.68-1.69a1.69 1.69 0 0 0-1.69 1.69c0 .93.76 1.68 1.69 1.68m1.39 9.94v-8.37H5.5v8.37h2.77z" />
  </svg>
);

const InstagramIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} fill="currentColor" viewBox="0 0 24 24">
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const PRESET_ICONS = [
  { name: 'Code', icon: LucideIcons.Code },
  { name: 'Database', icon: LucideIcons.Database },
  { name: 'Cpu', icon: LucideIcons.Cpu },
  { name: 'Globe', icon: LucideIcons.Globe },
  { name: 'Layers', icon: LucideIcons.Layers },
  { name: 'Terminal', icon: LucideIcons.Terminal },
  { name: 'Layout', icon: LucideIcons.Layout },
  { name: 'Server', icon: LucideIcons.Server },
];

const TECH_STACK = [
  'Unity', 'C#', 'Game Programming', 'AI', 'Blender', 'Git', 'Firebase', 'Supabase', 'Object Oriented Programming', "Zoom", "Trello", "Figma", "MySQL"
];

export interface Highlight {
  id: string;
  title: string;
  description: string;
  code: string;
  image_url: string;
}

export interface Experience {
  id: string | number;
  type?: string;
  position: string;
  org: string;
  duration?: string;
  startDate?: string;
  endDate?: string;
  desc?: string;
  techs?: string[];
}

export interface TechnologyItem {
  id: string | number;
  name: string;
  exp: string;
  desc: string;
  projects: string;
  icon?: string;
  icon_name?: string;
  icon_url?: string;
}

export interface ArtGalleryItem {
  id: string;
  title: string;
  description: string;
  img: string;
}


export default function PortfolioPage() {
  // --- States ---
  const [projects, setProjects] = useState<Project[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [experiences, setExperiences] = useState<Experience[]>([]);
  const [technologies, setTechnologies] = useState<TechnologyItem[]>([]);
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [iconMode, setIconMode] = useState<'preset' | 'upload'>('preset');
  const [selectedIconFile, setSelectedIconFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);


  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);
  const [isInteracting, setIsInteracting] = useState<boolean>(false);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const [dragStartX, setDragStartX] = useState<number>(0);

  // 3D Art Showcase States
  const [artGallery, setArtGallery] = useState<ArtGalleryItem[]>([]);
  const [artForm, setArtForm] = useState({ title: '', description: '', img: '' });
  const [editingArtId, setEditingArtId] = useState<string | null>(null);
  const [artImageMode, setArtImageMode] = useState<'url' | 'upload'>('url');
  const [selectedArtFile, setSelectedArtFile] = useState<File | null>(null);

  // Profile Image State & Loading
  const [profileImage, setProfileImage] = useState<string | null>(null);
  const [isProfileLoading, setIsProfileLoading] = useState<boolean>(true);
  const [newProfileFile, setNewProfileFile] = useState<File | null>(null);
  const [isSubmittingProfile, setIsSubmittingProfile] = useState<boolean>(false);
  const [devHours, setDevHours] = useState('1200+');
  const [isSavingDevHours, setIsSavingDevHours] = useState(false);

  // Admin & Auth States
  const [showAdminLogin, setShowAdminLogin] = useState<boolean>(false);
  const [isAdminLoggedIn, setIsAdminLoggedIn] = useState<boolean>(false);
  const [adminEmail, setAdminEmail] = useState<string>('');
  const [isAuthLoading, setIsAuthLoading] = useState<boolean>(false);
  const [isMagicLinkSent, setIsMagicLinkSent] = useState(false);
  const [showAdminDashboard, setShowAdminDashboard] = useState<boolean>(false);

  // TAB ADMIN DASHBOARD (Nambah 'art')
  const [adminTab, setAdminTab] = useState<'profile' | 'projects' | 'highlights' | 'experiences' | 'technologies' | 'art' | 'certificates' | 'messages'>('projects');
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Interactivity States
  const [hoveredVideo, setHoveredVideo] = useState<string | null>(null);
  const [selectedArt, setSelectedArt] = useState<any | null>(null);

  // Forms State
  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });

  // Admin editor states
  const [highlightForm, setHighlightForm] = useState({
    title: '',
    description: '',
    code: '',
    imageUrl: ''
  });
  const [editingHighlightId, setEditingHighlightId] = useState<string | null>(null);

  // Experience Form State
  const [experienceForm, setExperienceForm] = useState({
    type: 'Personal Projects',
    position: '',
    org: '',
    startDate: '',
    endDate: '',
    desc: '',
    techs: ''
  });
  const [editingExperienceId, setEditingExperienceId] = useState<string | number | null>(null);

  // Technologies Form State
  const [techForm, setTechForm] = useState({
    name: '',
    exp: '',
    desc: '',
    projects: '',
    icon: '',
  });
  const [editingTechId, setEditingTechId] = useState<string | number | null>(null);

  // Projects Form State
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null);
  const [editingProject, setEditingProject] = useState<Project | null>(null);

  // Certificate state is now handled inside AdminCertificateEditor component

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const fetchTechnologies = async () => {
    try {
      const { data, error } = await supabase
        .from('technologies')
        .select('*')
        .order('id', { ascending: true });

      if (error) throw error;

      if (data) {
        const formattedData = data.map((item) => ({
          id: item.id,
          name: item.name,
          exp: item.exp,
          desc: item.desc,
          projects: item.projects || '',
          icon: item.icon || '',
        }));

        setTechnologies(formattedData);
      }
    } catch (error) {
      console.error('Error fetching technologies:', error);
    }
  };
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

  const fetchData = async () => {
    try {
      setIsProfileLoading(true);
      const profileWithHours = await supabase.from('profile').select('profile_image, dev_hours').eq('id', 1).single();
      let profData: { profile_image: string | null; dev_hours?: string | null } | null = profileWithHours.data;
      let profileError = profileWithHours.error;
      // Keep the public portfolio available until the small SQL migration has been run.
      if (profileError && profileError.message.includes('dev_hours')) {
        const fallbackProfile = await supabase.from('profile').select('profile_image').eq('id', 1).single();
        profData = fallbackProfile.data;
        profileError = fallbackProfile.error;
      }
      if (profileError) throw profileError;
      if (profData?.profile_image) setProfileImage(profData.profile_image);
      if (profData?.dev_hours) setDevHours(profData.dev_hours);

      const { data: projData, error: projectsError } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
      if (projectsError) throw projectsError;
      if (projData) setProjects(projData);

      const { data: hlData } = await supabase.from('highlights').select('*').order('created_at', { ascending: false });
      if (hlData) setHighlights(hlData);

      const { data: expData, error: expError } = await supabase
        .from('journeys')
        .select('*')
        .order('created_at', { ascending: false });

      if (expError) throw expError;

      if (expData) {
        const mappedExperiences: Experience[] = expData.map((item: any) => ({
          id: item.id,
          type: item.role_or_category,
          position: item.title,
          org: item.location,
          startDate: item.start_date,
          endDate: item.end_date,
          duration: item.start_date
            ? `${item.start_date} - ${item.end_date || 'Present'}`
            : '',
          desc: item.description,
          techs: item.techs || [],
        }));
        setExperiences(mappedExperiences);
      }

      await fetchTechnologies();

      // Fetch 3D Art Gallery dari Supabase
      const { data: artData } = await supabase
        .from('art_gallery')
        .select('*')
        .order('created_at', { ascending: false });

      if (artData) {
        setArtGallery(artData);
      }
      

      const { data: certData, error: certificatesError } = await supabase.from('certificates').select('*').order('created_at', { ascending: false });
      if (certificatesError) throw certificatesError;
      if (certData) setCertificates(certData);

      
      

      const { data: msgData, error: messagesError } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
      if (messagesError) throw messagesError;
      if (msgData) setMessages(msgData);
    } catch (error: any) {
      console.error('fetchData error:', error);
      triggerToast(error?.message || 'Gagal memuat data admin.');
    } finally {
      setIsProfileLoading(false);
    }
    fetchCertificates();
    

      // Realtime Supabase Subscription
    const channel = supabase
      .channel('schema-db-changes')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'certificates' },
        () => fetchCertificates()
      )
      .subscribe();
      return () => {
      supabase.removeChannel(channel);
    };
  };

  const fetchAdminMessages = async () => {
    const { data, error } = await supabase.from('messages').select('*').order('created_at', { ascending: false });
    if (!error && data) setMessages(data as Message[]);
  };

  const handleEditProject = (project: Project) => {
    setEditingProjectId(project.id);
    setEditingProject(project);
  };

  const handleProjectSaved = (project: Project) => {
    setProjects((cur) => {
      if (editingProjectId) {
        return cur.map((item) => (item.id === project.id ? project : item));
      }
      return [project, ...cur];
    });
    setEditingProjectId(null);
    setEditingProject(null);
    triggerToast(editingProjectId ? 'Project berhasil diperbarui.' : 'Project berhasil ditambahkan.');
  };

  const handleProjectCancel = () => {
    setEditingProjectId(null);
    setEditingProject(null);
  };

  const handleDeleteProject = async (id: string) => {
    const { error } = await supabase.from('projects').delete().eq('id', id);
    if (error) {
      triggerToast('Gagal menghapus project.');
      return;
    }
    setProjects((cur) => cur.filter((p) => p.id !== id));
    triggerToast('Project dihapus.');
  };

  // --- CRUD HIGHLIGHTS ---
  const handleSaveHighlight = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: highlightForm.title,
      description: highlightForm.description,
      code: highlightForm.code,
      image_url: highlightForm.imageUrl
    };

    try {
      if (editingHighlightId) {
        const { data, error } = await supabase
          .from('highlights')
          .update(payload)
          .eq('id', editingHighlightId)
          .select();

        if (error) throw error;
        if (data) {
          setHighlights((cur) => cur.map((h) => (h.id === editingHighlightId ? data[0] : h)));
          triggerToast('Highlight berhasil diperbarui!');
        }
      } else {
        const { data, error } = await supabase
          .from('highlights')
          .insert([payload])
          .select();

        if (error) throw error;
        if (data) {
          setHighlights((cur) => [data[0], ...cur]);
          triggerToast('Highlight berhasil ditambahkan!');
        }
      }

      setEditingHighlightId(null);
      setHighlightForm({ title: '', description: '', code: '', imageUrl: '' });
    } catch (err: any) {
      triggerToast(err?.message || 'Gagal menyimpan highlight ke Supabase.');
    }
  };

  const handleDeleteHighlight = async (id: string) => {
    try {
      const { error } = await supabase.from('highlights').delete().eq('id', id);
      if (error) throw error;
      setHighlights((cur) => cur.filter((h) => h.id !== id));
      triggerToast('Highlight terhapus.');
    } catch (err: any) {
      triggerToast(err?.message || 'Gagal menghapus highlight.');
    }
  };

  // --- CRUD EXPERIENCES ---
  const handleSaveExperience = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      role_or_category: experienceForm.type,
      title: experienceForm.position,
      location: experienceForm.org,
      start_date: experienceForm.startDate || null,
      end_date: experienceForm.endDate || null,
      description: experienceForm.desc,
    };

    try {
      if (editingExperienceId) {
        const { data, error } = await supabase
          .from('journeys')
          .update(payload)
          .eq('id', editingExperienceId)
          .select();

        if (error) throw error;

        if (data && data.length > 0) {
          const updatedExp = {
            id: data[0].id,
            type: data[0].role_or_category,
            position: data[0].title,
            org: data[0].location,
            startDate: data[0].start_date,
            endDate: data[0].end_date,
            duration: data[0].start_date
              ? `${data[0].start_date} - ${data[0].end_date || 'Present'}`
              : '',
            desc: data[0].description,
            techs: experienceForm.techs ? experienceForm.techs.split(',').map((t) => t.trim()) : [],
          };

          setExperiences((cur) => cur.map((exp) => (exp.id === editingExperienceId ? updatedExp : exp)));
          triggerToast('Journey berhasil diperbarui!');
        }
      } else {
        const { data, error } = await supabase
          .from('journeys')
          .insert([payload])
          .select();

        if (error) throw error;

        if (data && data.length > 0) {
          const newExp = {
            id: data[0].id,
            type: data[0].role_or_category,
            position: data[0].title,
            org: data[0].location,
            startDate: data[0].start_date,
            endDate: data[0].end_date,
            duration: data[0].start_date
              ? `${data[0].start_date} - ${data[0].end_date || 'Present'}`
              : '',
            desc: data[0].description,
            techs: experienceForm.techs ? experienceForm.techs.split(',').map((t) => t.trim()) : [],
          };

          setExperiences((cur) => [newExp, ...cur]);
          triggerToast('Journey berhasil ditambahkan!');
        }
      }

      setEditingExperienceId(null);
      setExperienceForm({ type: 'Personal Projects', position: '', org: '', startDate: '', endDate: '', desc: '', techs: '' });
    } catch (err: any) {
      triggerToast(err?.message || 'Gagal menyimpan journeys ke Supabase.');
    }
  };

  const handleDeleteExperience = async (id: string | number) => {
    try {
      const { error } = await supabase.from('journeys').delete().eq('id', id);
      if (error) throw error;
      setExperiences((cur) => cur.filter((exp) => exp.id !== id));
      triggerToast('Journey terhapus.');
    } catch (err: any) {
      triggerToast(err?.message || 'Gagal menghapus journey.');
    }
  };

  // --- CRUD TECHNOLOGIES ---
  const handleSaveTechnology = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      let iconValue = techForm.icon;

      const payload = {
        name: techForm.name,
        exp: techForm.exp,
        desc: techForm.desc,
        projects: techForm.projects,
        icon: iconValue,
      };

      let response;

      if (editingTechId) {
        response = await supabase
          .from('technologies')
          .update(payload)
          .eq('id', editingTechId)
          .select();
      } else {
        response = await supabase
          .from('technologies')
          .insert([payload])
          .select();
      }

      if (response.error) throw response.error;

      if (!response.data || response.data.length === 0) {
        throw new Error('Data gagal disimpan. Kemungkinan terblokir oleh Supabase RLS Policy.');
      }

      setTechForm({ name: '', exp: '', desc: '', projects: '', icon: '' });
      setSelectedIconFile(null);
      setEditingTechId(null);
      fetchTechnologies();
      triggerToast('Teknologi berhasil disimpan!');
    } catch (error: any) {
      console.error('Error detail:', error);
      triggerToast(error?.message || 'Gagal menyimpan teknologi.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteTechnology = async (id: string | number) => {
    try {
      const { error } = await supabase.from('technologies').delete().eq('id', id);
      if (error) throw error;
      setTechnologies((cur) => cur.filter((t) => t.id !== id));
      triggerToast('Teknologi berhasil dihapus.');
    } catch (err: any) {
      triggerToast(err?.message || 'Gagal menghapus teknologi.');
    }
  };

  // --- CRUD 3D ART SHOWCASE ---
  const handleSaveArt = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      let imageUrl = artForm.img;

      if (artImageMode === 'upload' && selectedArtFile) {
        const fileExt = selectedArtFile.name.split('.').pop();
        const fileName = `art-${Date.now()}-${Math.random()}.${fileExt}`;
        const filePath = `3d-art/${fileName}`;

        const { error: uploadErr } = await supabase.storage
          .from('portfolio-images')
          .upload(filePath, selectedArtFile, { upsert: true });

        if (uploadErr) throw uploadErr;

        const { data: publicData } = supabase.storage.from('portfolio-images').getPublicUrl(filePath);
        imageUrl = publicData.publicUrl;
      }

      const payload = {
        title: artForm.title,
        description: artForm.description,
        img: imageUrl,
      };

      if (editingArtId) {
        const { data, error } = await supabase
          .from('art_gallery')
          .update(payload)
          .eq('id', editingArtId)
          .select();

        if (error) throw error;
        if (data) {
          setArtGallery((cur) =>
            cur.map((item) => (item.id === editingArtId ? data[0] : item))
          );
          triggerToast('3D Art berhasil diperbarui!');
        }
      } else {
        const { data, error } = await supabase
          .from('art_gallery')
          .insert([payload])
          .select();

        if (error) throw error;
        if (data) {
          setArtGallery((cur) => [data[0], ...cur]);
          triggerToast('3D Art baru berhasil ditambahkan!');
        }
      }

      setEditingArtId(null);
      setArtForm({ title: '', description: '', img: '' });
      setSelectedArtFile(null);
    } catch (err: any) {
      triggerToast(err?.message || 'Gagal menyimpan 3D Art ke Supabase.');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteArt = async (id: string) => {
    try {
      const { error } = await supabase.from('art_gallery').delete().eq('id', id);
      if (error) throw error;
      setArtGallery((cur) => cur.filter((art) => art.id !== id));
      triggerToast('3D Art berhasil dihapus.');
    } catch (err: any) {
      triggerToast(err?.message || 'Gagal menghapus 3D Art.');
    }
  };

  // Certificate CRUD is now handled inside AdminCertificateEditor component

  const handleProfileUpload = async () => {
    if (!newProfileFile) return;

    try {
      const fileExt = newProfileFile.name.split('.').pop();
      const fileName = `profile-${Date.now()}.${fileExt}`;
      const filePath = `profiles/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('portfolio-images')
        .upload(filePath, newProfileFile, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage.from('portfolio-images').getPublicUrl(filePath);
      const updatedUrl = `${publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase
        .from('profile')
        .update({ profile_image: updatedUrl })
        .eq('id', 1);

      if (updateError) throw updateError;

      setProfileImage(updatedUrl);
      setNewProfileFile(null);
      triggerToast('Foto profil berhasil diperbarui!');
    } catch (error: any) {
      console.error('Gagal upload profil:', error);
      triggerToast('Gagal mengunggah foto profil.');
    }
  };

  const handleSaveDevHours = async () => {
    const value = devHours.trim();
    if (!value) {
      triggerToast('Masukkan total jam development terlebih dahulu.');
      return;
    }

    setIsSavingDevHours(true);
    const { error } = await supabase
      .from('profile')
      .update({ dev_hours: value })
      .eq('id', 1);
    setIsSavingDevHours(false);

    if (error) {
      triggerToast('Gagal menyimpan Development Hours. Jalankan pembaruan SQL terlebih dahulu.');
      return;
    }

    triggerToast('Development Hours berhasil diperbarui.');
  };

  useEffect(() => {
    
    fetchData();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
        e.preventDefault();
        setShowAdminLogin(true);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (showAdminDashboard && isAdminLoggedIn) {
      fetchAdminMessages();
    }
  }, [showAdminDashboard, isAdminLoggedIn]);

  useEffect(() => {
    const syncVerifiedAdmin = async (accessToken?: string) => {
      if (!accessToken) {
        setIsAdminLoggedIn(false);
        return;
      }

      try {
        const response = await fetch('/api/admin-otp/status', {
          headers: { Authorization: `Bearer ${accessToken}` },
          cache: 'no-store',
        });
        const data = await response.json() as { verified?: boolean };
        setIsAdminLoggedIn(data.verified === true);
      } catch {
        setIsAdminLoggedIn(false);
      }
    };

    (async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        await syncVerifiedAdmin(session?.access_token);
      } catch { }
    })();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      void syncVerifiedAdmin(session?.access_token);
    });
    return () => subscription.unsubscribe();
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: adminEmail.trim(),
        options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
      });
      if (error) {
        triggerToast(error.message || 'Gagal mengirim link login ke email.');
        return;
      }

      setIsMagicLinkSent(true);
      triggerToast('Link login sudah dikirim ke email admin.');
    } catch (error) {
      triggerToast(error instanceof Error ? error.message : 'Gagal mengirim link login ke email.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleResendMagicLink = async () => {
    setIsAuthLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOtp({
        email: adminEmail.trim(),
        options: { shouldCreateUser: false, emailRedirectTo: window.location.origin },
      });
      triggerToast(error ? error.message : 'Link login baru sudah dikirim ke email.');
    } catch (error) {
      triggerToast(error instanceof Error ? error.message : 'Gagal mengirim ulang link login.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    const { error } = await supabase.auth.signOut();
    setIsAdminLoggedIn(false);
    setShowAdminDashboard(false);
    triggerToast(error ? error.message : 'Anda telah keluar dari admin panel.');
  };

  const handleContactSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const { error } = await supabase.from('messages').insert([contactForm]);
    if (!error) {
      triggerToast('Pesan berhasil terkirim!');
      setContactForm({ name: '', email: '', message: '' });
      fetchData();
    }
  };

  return (
    <MouseProvider>
      <div className="min-h-screen bg-[#05070C] text-[#F8FAFC] relative overflow-hidden font-sans selection:bg-[#1797E6]/30 selection:text-[#1797E6]">
        {!showAdminDashboard && <CursorSpotlight />}

        {/* Dynamic Ambient Background Glow & Grid */}
        <div className="fixed inset-0 pointer-events-none z-0">
          <FloatingElement depth={0.15} className="absolute inset-0">
            <div className="absolute top-[-10%] left-[-10%] w-[55vw] h-[55vw] rounded-full bg-radial from-[#1797E6]/15 via-transparent to-transparent blur-[130px]" />
          </FloatingElement>
          <FloatingElement depth={0.25} className="absolute inset-0">
            <div className="absolute bottom-[-10%] right-[-10%] w-[50vw] h-[50vw] rounded-full bg-radial from-[#1797E6]/10 via-transparent to-transparent blur-[140px]" />
          </FloatingElement>
          <FloatingElement depth={0.05} idleFloat={false} className="absolute inset-0">
            <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />
          </FloatingElement>
        </div>

      {/* Toast Notification */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed top-6 right-6 z-50 bg-[#1797E6] text-white px-5 py-3 rounded-xl shadow-2xl flex items-center gap-2 text-sm font-semibold max-w-md border border-white/20">
            <Sparkles className="w-5 h-5 shrink-0" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Navbar */}
      <nav className="sticky top-0 z-40 backdrop-blur-xl bg-[#05070C]/80 border-b border-white/5 px-6 py-4">
        <div className="max-w-7xl mx-auto flex justify-between items-center">
          <div onClick={() => setShowAdminLogin(true)} className="cursor-pointer font-bold text-xl tracking-wider select-none group flex items-center gap-1.5">
            <span className="text-white group-hover:text-[#1797E6] transition-colors">Ihsan</span>
            <span className="text-[#1797E6]">.dev</span>
          </div>

          <div className="hidden sm:flex gap-8 text-xs font-semibold uppercase tracking-wider text-slate-400">
            <a href="#projects" className="hover:text-white transition-colors">Projects</a>
            <a href="#programming" className="hover:text-white transition-colors">Highlights</a>
            <a href="#certificates" className="hover:text-white transition-colors">Certificates</a>
            <a href="#experience" className="hover:text-white transition-colors">Experience</a>
            <a href="#tech" className="hover:text-white transition-colors">Tech</a>
            <a href="#art" className="hover:text-white transition-colors">3D Art</a>
            <a href="#contact" className="hover:text-white transition-colors">Contact</a>
          </div>

          {isAdminLoggedIn && (
            <button onClick={() => setShowAdminDashboard(true)} className="px-4 py-2 text-xs bg-[#1797E6]/20 text-[#1797E6] rounded-xl flex items-center gap-2 border border-[#1797E6]/40 hover:bg-[#1797E6]/30 transition-all">
              <LayoutDashboard className="w-4 h-4" /> Admin Panel
            </button>
          )}
        </div>
      </nav>

      {/* HERO SECTION */}
      <section className="relative min-h-[calc(100vh-73px)] max-w-7xl mx-auto px-6 flex items-center justify-center py-12 lg:py-0">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center w-full">

          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-6 space-y-6 text-left"
          >
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold tracking-wide">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                </span>
                Available for Freelance
              </div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-slate-300 text-xs font-medium">
                Hello, I'm
              </div>
            </div>

            <div className="space-y-2">
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-white leading-tight">
                Ihsan Hilmi Ubaidillah
              </h1>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#1797E6] via-cyan-400 to-blue-500 tracking-tight">
                Unity Game Programmer
              </h2>
            </div>

            <p className="text-slate-200 text-base sm:text-lg font-medium leading-relaxed">
              Building immersive gameplay systems with C# while bringing ideas to life through interactive 3D experiences.
            </p>

            <p className="text-slate-400 text-sm sm:text-base leading-relaxed">
              I specialize in developing gameplay mechanics, game systems, AI behaviors, UI interactions, and optimization using Unity and C#. Beyond programming, I also create and integrate 3D assets with Blender, allowing me to transform concepts into complete, interactive game experiences.
            </p>

            <div className="flex flex-wrap gap-4 pt-2">
              <a
                  href="#projects"
                  className="relative group overflow-hidden px-7 py-3.5 rounded-xl font-semibold text-sm transition-all text-white bg-[#1797E6] shadow-[0_0_25px_rgba(23,151,230,0.4)] hover:shadow-[0_0_35px_rgba(23,151,230,0.7)] flex items-center gap-2 border border-cyan-400/50"
                >
                  <Gamepad2 className="w-4 h-4 transition-transform group-hover:scale-110" />
                  <span>View My Projects</span>
              </a>
              <a
                  href="#contact"
                  className="px-7 py-3.5 rounded-xl font-semibold text-sm transition-all text-slate-200 bg-white/5 hover:bg-white/10 border border-white/10 backdrop-blur-md hover:border-white/20 flex items-center gap-2"
                >
                  <span>Contact Me</span>
                  <ArrowUpRight className="w-4 h-4 opacity-70" />
              </a>
            </div>

            <div className="pt-6 border-t border-white/5">
              <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-3">Core Expertise</p>
              <div className="flex flex-wrap gap-2">
                {TECH_STACK.map((tech) => (
                  <span
                    key={tech}
                    className="px-3 py-1 rounded-lg bg-white/[0.03] border border-white/10 text-xs text-slate-300 font-mono hover:border-[#1797E6]/40 hover:text-white transition-colors"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="lg:col-span-6 relative flex items-center justify-center min-h-[480px]"
          >
            <FloatingElement depth={0.4} idleFloat={false} className="w-full h-full flex items-center justify-center">
            <div className="absolute w-80 h-80 sm:w-96 sm:h-96 rounded-full bg-[#1797E6]/25 blur-3xl pointer-events-none animate-pulse" />
            <div className="absolute w-64 h-64 rounded-full bg-cyan-500/20 blur-2xl pointer-events-none" />

            <div className="relative z-10 group cursor-pointer">
              <div className="absolute -inset-1 rounded-3xl bg-gradient-to-r from-[#1797E6] via-cyan-400 to-blue-600 opacity-70 blur group-hover:opacity-100 group-hover:blur-md transition-all duration-500" />

              <div className="relative rounded-3xl bg-[#090D16] border border-white/20 p-3.5 shadow-2xl backdrop-blur-xl max-w-sm sm:max-w-md overflow-hidden">
                <div className="relative w-full aspect-[4/5] rounded-2xl overflow-hidden bg-slate-900 border border-white/10">
                  {isProfileLoading ? (
                    <div className="w-full h-full relative bg-[#090D1A] overflow-hidden flex flex-col justify-between p-6">
                      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-cyan-500/10 to-transparent -translate-x-full animate-[shimmer_2s_infinite]" />
                      <div className="flex justify-between items-center z-10">
                        <div className="w-12 h-3 rounded-full bg-white/10 animate-pulse" />
                        <div className="w-3 h-3 rounded-full bg-cyan-500/40 animate-ping" />
                      </div>
                      <div className="relative flex items-center justify-center my-auto z-10">
                        <div className="w-20 h-20 rounded-full border-2 border-dashed border-[#1797E6]/40 animate-spin" />
                        <Terminal className="w-8 h-8 text-[#1797E6]/70 absolute animate-pulse" />
                      </div>
                      <div className="space-y-2 z-10">
                        <div className="h-4 w-3/4 rounded-md bg-white/10 animate-pulse" />
                        <div className="h-3 w-1/2 rounded-md bg-cyan-500/20 animate-pulse" />
                      </div>
                    </div>
                  ) : (
                    <>
                      <img
                        src={profileImage || '/default-avatar.png'}
                        alt="Ihsan Hilmi Ubaidillah"
                        className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700 ease-out"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#05070C] via-transparent to-transparent opacity-80" />
                      <div className="absolute bottom-4 left-4 right-4 z-10 flex items-center justify-between">
                        <div>
                          <h3 className="text-white font-bold text-lg drop-shadow-md">Ihsan Hilmi</h3>
                          <p className="text-cyan-400 font-mono text-xs font-semibold">@ihsan.dev</p>
                        </div>
                        <div className="flex items-center gap-1.5 bg-black/60 backdrop-blur-md px-3 py-1.5 rounded-full border border-white/15">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                          <span className="text-[11px] font-medium text-slate-200">Verified Dev</span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
                <div className="absolute top-6 left-6 w-3 h-3 border-t-2 border-l-2 border-[#1797E6] pointer-events-none" />
                <div className="absolute top-6 right-6 w-3 h-3 border-t-2 border-r-2 border-[#1797E6] pointer-events-none" />
              </div>
            </div>

            <FloatingElement depth={0.6} idleFloat={false} className="absolute -top-4 right-0 sm:right-4 z-20">
              <motion.div
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
                className="bg-[#0A0E1A]/90 border border-[#1797E6]/40 backdrop-blur-xl p-3.5 rounded-2xl shadow-xl text-left max-w-[200px]"
              >
              <div className="flex items-center gap-2 mb-1 text-[#1797E6]">
                <Gamepad2 className="w-4 h-4" />
                <span className="text-[11px] font-bold tracking-wider uppercase">Engine</span>
              </div>
              <p className="text-xs font-bold text-white">Unity 3D / C#</p>
              <p className="text-[10px] text-slate-400 mt-0.5">Gameplay Systems</p>
            </motion.div>
          </FloatingElement>

          <FloatingElement depth={0.7} idleFloat={false} className="absolute -bottom-6 left-0 sm:left-4 z-20">
            <motion.div
              animate={{ y: [0, 8, 0] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut", delay: 1 }}
              className="bg-[#0A0E1A]/90 border border-emerald-500/30 backdrop-blur-xl p-3.5 rounded-2xl shadow-2xl text-left max-w-[210px]"
            >
              <div className="flex items-center gap-2 mb-1 text-emerald-400">
                <Sparkles className="w-4 h-4" />
                <span className="text-[11px] font-bold tracking-wider uppercase">Focus</span>
              </div>
              <p className="text-xs font-semibold text-slate-200">Interactive Mechanics</p>
              <div className="mt-1.5 flex items-center gap-1.5 text-[10px] text-emerald-400 font-mono">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" /> AI & Physics Systems
              </div>
            </motion.div>
          </FloatingElement>
          </FloatingElement>
        </motion.div>
        </div>

        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 opacity-50 hover:opacity-100 transition-opacity">
          <span className="text-[10px] uppercase tracking-widest font-semibold text-slate-400">Scroll</span>
          <ChevronDown className="w-4 h-4 animate-bounce text-[#1797E6]" />
        </div>
      </section>

      {/* SECTION 1 — FEATURED PROJECTS */}
      <section id="projects" className="max-w-7xl mx-auto px-6 py-28 border-t border-white/10 relative z-10 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">Featured Projects</h2>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto leading-relaxed">
            A selection of projects that showcase my expertise in Unity gameplay programming, technical problem solving, and interactive experiences.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {projects.length > 0 ? (
            projects.map((p, idx) => (
              <TiltCard key={p.id} className="h-full">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.6, delay: idx * 0.15 }}
                  onMouseEnter={() => setHoveredVideo(p.id)}
                  onMouseLeave={() => setHoveredVideo(null)}
                  className="group relative bg-[#0A0E1A]/80 backdrop-blur-xl border border-white/10 rounded-3xl overflow-hidden hover:border-[#1797E6]/60 transition-all duration-500 shadow-2xl hover:shadow-[0_0_30px_rgba(23,151,230,0.25)] flex flex-col justify-between h-full"
                >
                <div>
                  <div className="relative h-72 overflow-hidden bg-slate-900 border-b border-white/10">
                    {hoveredVideo === p.id && p.videoUrl ? (
                      <video src={p.videoUrl} autoPlay loop muted className="w-full h-full object-cover" />
                    ) : (() => {
                      const imageSrc = (p.imageUrl || p.image_url || '').trim();
                      return imageSrc ? (
                        <img src={imageSrc} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#0F172A] via-[#111827] to-[#1E293B] text-slate-400 text-sm">
                          No image available
                        </div>
                      );
                    })()}
                    <div className="absolute top-4 left-4 flex gap-2">
                      <span className="bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold text-white border border-white/20 uppercase tracking-wider">
                        {p.category}
                      </span>
                      {p.created_at && (
                        <span className="bg-[#1797E6]/20 text-[#1797E6] backdrop-blur-md px-3 py-1 rounded-full text-[10px] font-bold border border-[#1797E6]/40 uppercase tracking-wider">
                          {new Date(p.created_at).toLocaleDateString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-8 space-y-4">
                    <div className="space-y-1">
                      <span className="text-[11px] font-semibold text-[#1797E6] uppercase tracking-wider">{p.category}</span>
                      <h3 className="text-2xl font-bold text-white group-hover:text-[#1797E6] transition-colors">{p.title}</h3>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed">{p.description}</p>

                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {(p.technologies || []).map((t, idx) => (
                        <span key={`${t}-${idx}`} className="px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[10px] font-mono text-cyan-400">{t}</span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="p-8 pt-0 flex flex-wrap gap-3">
                  <a href={p.project_url || '#'} className="flex-1 py-3 bg-[#1797E6] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 transition-all shadow-lg shadow-[#1797E6]/20">
                    <Eye className="w-4 h-4" /> View Project
                  </a>
                  <a href={p.github_url || '#'} target="_blank" rel="noreferrer" className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/10 transition-all">
                    <FolderGit2 className="w-4 h-4" />
                  </a>
                  <a href={p.project_url || '#'} className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/10 transition-all">
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </motion.div>
              </TiltCard>
            ))
          ) : (
            <div className="col-span-1 lg:col-span-2 rounded-3xl border border-dashed border-white/15 bg-white/5 p-10 text-center text-slate-300">
              <p className="text-lg font-semibold text-white mb-2">Belum ada project</p>
              <p>Tambahkan project melalui Admin Panel untuk menampilkannya di halaman ini.</p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 2 — PROGRAMMING HIGHLIGHTS */}
      <section id="programming" className="max-w-7xl mx-auto px-6 py-28 border-t border-white/10 relative z-10 space-y-12">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#1797E6]/10 border border-[#1797E6]/30 text-[#1797E6] text-xs font-mono font-semibold">
            <Terminal className="w-3.5 h-3.5" /> Code & System Architecture
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">Programming Highlights</h2>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto">Clean, scalable, and efficient programming systems built with best practices, optimized for seamless integration into Unity-based projects.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {highlights.length > 0 ? (
            highlights.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="group bg-[#0A0E1A]/90 border border-white/10 rounded-2xl p-6 hover:border-[#1797E6]/50 transition-all duration-300 space-y-4 shadow-xl flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-[#1797E6]/10 text-[#1797E6] border border-[#1797E6]/20 shrink-0">
                      <Gamepad2 className="w-6 h-6" />
                    </div>
                    <h3 className="font-bold text-white text-xl tracking-tight">{item.title}</h3>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{item.description}</p>

                  {item.image_url && (
                    <div className="rounded-xl overflow-hidden border border-white/10 h-44 relative bg-slate-900">
                      <img src={item.image_url} alt={item.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    </div>
                  )}
                </div>

                <div className="bg-[#050811] rounded-xl p-4 border border-white/10 font-mono text-[12px] text-cyan-300 overflow-x-auto leading-relaxed shadow-inner">
                  <pre><code>{item.code}</code></pre>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 rounded-3xl border border-dashed border-white/15 bg-white/5 p-12 text-center text-slate-300 space-y-2">
              <Code2 className="w-10 h-10 text-[#1797E6] mx-auto opacity-50 mb-2" />
              <p className="text-lg font-semibold text-white">Belum ada highlight coding</p>
              <p className="text-xs text-slate-400">Tambahkan highlight snippet C# melalui Admin Panel untuk menampilkannya di halaman ini.</p>
            </div>
          )}
        </div>
      </section>

      {/* SECTION 3 — EXPERIENCE TIMELINE */}
      <section id="experience" className="max-w-5xl mx-auto px-6 py-28 border-t border-white/10 relative z-10 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">Experience Journey</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">A collection of my development projects, independent research, and programming experiments.</p>
        </div>

        <div className="relative border-l-2 border-[#1797E6]/30 ml-4 md:ml-8 space-y-12">
          {experiences.length > 0 ? (
            experiences.map((exp, idx) => (
              <motion.div
                key={exp.id || idx}
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: idx * 0.15 }}
                className="relative pl-8 group"
              >
                <div className="absolute -left-[9px] top-1.5 w-4 h-4 rounded-full bg-[#05070C] border-2 border-[#1797E6] group-hover:bg-[#1797E6] transition-all duration-300" />
                <TiltCard maxTilt={3}>
                <div className="bg-[#0A0E1A]/80 border border-white/10 rounded-2xl p-6 sm:p-8 hover:border-[#1797E6]/50 transition-all space-y-4 shadow-xl">
                  <div className="flex flex-wrap justify-between items-start gap-2">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded bg-[#1797E6]/20 text-[#1797E6] border border-[#1797E6]/30">
                        {exp.type}
                      </span>
                      <h3 className="text-xl font-bold text-white mt-2">{exp.position}</h3>
                      <p className="text-xs text-slate-400">{exp.org}</p>
                    </div>
                    <span className="text-xs font-mono text-cyan-400 bg-white/5 px-3 py-1 rounded-full border border-white/10">
                      {exp.duration}
                    </span>
                  </div>

                  <p className="text-xs text-slate-300 leading-relaxed">{exp.desc}</p>

                  {exp.techs && exp.techs.length > 0 && (
                    <div className="space-y-2 pt-2 border-t border-white/5">
                      <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Achievements & Technologies:</p>
                      <div className="flex flex-wrap gap-2">
                        {exp.techs.map((t, tIdx) => (
                          <span key={`${t}-${tIdx}`} className="px-2.5 py-0.5 rounded bg-white/5 border border-white/10 text-[10px] font-mono text-slate-300">{t}</span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                </TiltCard>
              </motion.div>
            ))
          ) : (
            <div className="rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-slate-400">
              Belum ada riwayat pengalaman. Tambahkan melalui Admin Panel.
            </div>
          )}
        </div>
      </section>

      {/* SECTION 4 — TECHNOLOGIES */}
      <section id="tech" className="max-w-7xl mx-auto px-6 py-28 border-t border-white/10 relative z-10 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">Technologies & Tools</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">Technologies & Tools I Use Daily.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {technologies.length > 0 ? (
            technologies.map((t, idx) => (
              <motion.div
                key={t.id || idx}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.08 }}
                className="bg-[#0A0E1A]/80 border border-white/10 rounded-2xl p-6 hover:border-[#1797E6]/50 transition-all flex items-start gap-4 shadow-xl group"
              >
                <div className="p-3 rounded-xl bg-[#1797E6]/10 border border-[#1797E6]/30 text-[#1797E6] group-hover:scale-110 transition-transform">
                  {renderTechIcon(t.icon)}
                </div>
                <div className="space-y-1.5 flex-1">
                  <div className="flex justify-between items-center">
                    <h3 className="font-bold text-white text-base">{t.name}</h3>
                    <span className="text-[10px] font-mono bg-white/10 px-2 py-0.5 rounded text-cyan-400">{t.exp}</span>
                  </div>
                  <p className="text-xs text-slate-400 leading-relaxed">{t.desc}</p>
                  <p className="text-[10px] text-slate-500 font-mono pt-1">Related: {t.projects}</p>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-1 md:col-span-2 lg:col-span-3 rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-slate-400">
              Belum ada data teknologi. Tambahkan melalui Admin Panel.
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5 — 3D ART SHOWCASE (DISINKRONKAN DENGAN SUPABASE & STATE KOSONG) */}
      <section id="art" className="max-w-7xl mx-auto px-6 py-28 border-t border-white/10 relative z-10 space-y-12">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 text-xs font-mono font-semibold">
            <Box className="w-3.5 h-3.5" /> Blender & Visual Art
          </div>
          <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">3D Art Showcase</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">A collection of visual explorations and 3D assets created to complement the game development pipeline.</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {artGallery.length > 0 ? (
            artGallery.map((art, idx) => (
              <motion.div
                key={art.id || idx}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: idx * 0.1 }}
                onClick={() => setSelectedArt(art)}
                className="group cursor-pointer bg-[#0A0E1A] border border-white/10 rounded-2xl overflow-hidden hover:border-[#1797E6]/60 transition-all shadow-xl"
              >
                <div className="h-48 overflow-hidden relative bg-slate-900">
                  <img src={art.img} alt={art.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <ImageIcon className="w-8 h-8 text-white" />
                  </div>
                </div>
                <div className="p-4 space-y-1">
                  <h3 className="font-bold text-white text-sm group-hover:text-[#1797E6] transition-colors">{art.title}</h3>
                  <p className="text-[11px] text-slate-400 line-clamp-2">
                    {art.description}
                  </p>
                </div>
              </motion.div>
            ))
          ) : (
            <div className="col-span-1 sm:col-span-2 lg:col-span-4 rounded-2xl border border-dashed border-white/15 bg-white/5 p-8 text-center text-slate-400">
              Belum ada karya 3D Art. Tambahkan melalui Admin Panel.
            </div>
          )}
        </div>
      </section>

      {/* SECTION 5.5 — CERTIFICATES SHOWCASE */}
      <CertificateShowcase />

      {/* SECTION 6 — PROJECT STATISTICS */}
      <section className="max-w-7xl mx-auto px-6 py-20 border-t border-white/10 relative z-10">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
          {[
            { label: 'Projects', value: projects.length },
            { label: 'Games', value: projects.filter((project) => project.category?.trim().toLowerCase() === 'games').length },
            { label: 'Programming Highlights', value: highlights.length },
            { label: 'Hours', value: devHours },
            { label: '3D Showcase', value: artGallery.length },
          ].map((stat, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
              className="bg-[#0A0E1A]/60 border border-white/10 rounded-2xl p-6 backdrop-blur-xl"
            >
              <p className="text-3xl sm:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-[#1797E6] to-cyan-400">{stat.value}</p>
              <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-2">{stat.label}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* SECTION 7 — CONTACT */}
      <section id="contact" className="max-w-4xl mx-auto px-6 py-28 border-t border-white/10 relative z-10 space-y-12">
        <div className="text-center space-y-3">
          <h2 className="text-4xl sm:text-5xl font-black text-white tracking-tight">Get In Touch</h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">Interested in collaborating on Unity projects or talking about game development? I'd love to hear from you.</p>
        </div>

        <div className="bg-[#0A0E1A]/80 border border-white/10 rounded-3xl p-8 sm:p-12 backdrop-blur-2xl relative overflow-hidden shadow-2xl space-y-8">
          <form onSubmit={handleContactSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <input type="text" placeholder="Full Name" required value={contactForm.name} onChange={e => setContactForm({ ...contactForm, name: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-[#1797E6]" />
              <input type="email" placeholder="Email Address" required value={contactForm.email} onChange={e => setContactForm({ ...contactForm, email: e.target.value })} className="bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-[#1797E6]" />
            </div>
            <textarea rows={4} placeholder="Your Message" required value={contactForm.message} onChange={e => setContactForm({ ...contactForm, message: e.target.value })} className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3.5 text-xs text-white focus:outline-none focus:border-[#1797E6]" />
            <button type="submit" className="w-full py-4 bg-[#1797E6] hover:bg-blue-600 font-semibold text-xs rounded-xl text-white transition-all shadow-lg shadow-[#1797E6]/25 flex items-center justify-center gap-2">
              <Send className="w-4 h-4" /> Send Message
            </button>
          </form>

          <div className="pt-8 border-t border-white/10 flex flex-wrap justify-between items-center gap-4">
            <div className="flex flex-wrap gap-4">
              <a href="https://github.com/IhsanHU-coder" target="_blank" rel="noreferrer" className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/10 transition-all">
                <GithubIcon className="w-4 h-4" />
              </a>
              <a href="https://www.linkedin.com/in/ihsangamedev" target="_blank" rel="noreferrer" className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/10 transition-all">
                <LinkedinIcon className="w-4 h-4" />
              </a>
              <a href="https://www.instagram.com/ihsangamedev" target="_blank" rel="noreferrer" className="p-3 bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white rounded-xl border border-white/10 transition-all">
                <InstagramIcon className="w-4 h-4" />
              </a>
            </div>

            <a href="#" className="px-5 py-3 bg-white/5 hover:bg-white/10 text-slate-200 rounded-xl border border-white/10 text-xs font-semibold flex items-center gap-2 transition-all">
              <Download className="w-4 h-4" /> Download CV
            </a>
          </div>
        </div>
      </section>

      {/* MODAL ART PREVIEW */}
      <AnimatePresence>
        {selectedArt && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-6">
            <div className="max-w-3xl w-full bg-[#0A0E1A] border border-white/20 rounded-3xl overflow-hidden relative shadow-2xl">
              <button onClick={() => setSelectedArt(null)} className="absolute top-4 right-4 p-2 bg-black/60 rounded-full text-white z-10"><X className="w-5 h-5" /></button>
              <img src={selectedArt.img} alt={selectedArt.title} className="w-full max-h-[70vh] object-cover" />
              <div className="p-6 space-y-2">
                <h3 className="text-xl font-bold text-white">{selectedArt.title}</h3>
                <p className="text-xs text-slate-300">{selectedArt.description || selectedArt.desc}</p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SECRET ADMIN LOGIN MODAL */}
      <AnimatePresence>
        {showAdminLogin && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-6">
            <div className="bg-[#0A0E1A] border border-white/15 rounded-3xl p-6 w-full max-w-sm space-y-4 relative shadow-2xl">
              <button
                onClick={async () => {
                  setIsMagicLinkSent(false);
                  setShowAdminLogin(false);
                }}
                className="absolute top-4 right-4 text-slate-400 hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-[#1797E6]">
                <Lock className="w-5 h-5" />
                <h3 className="font-bold text-white text-lg">{isMagicLinkSent ? 'Check Your Email' : 'Admin Access'}</h3>
              </div>
              {isMagicLinkSent ? (
                <div className="space-y-3">
                  <p className="text-xs leading-relaxed text-slate-400">Link login dikirim ke {adminEmail}. Buka email ini di browser yang sama untuk melanjutkan.</p>
                  <button type="button" onClick={handleResendMagicLink} disabled={isAuthLoading} className="w-full text-xs text-cyan-400 hover:text-cyan-300 disabled:opacity-50 transition-colors">
                    {isAuthLoading ? 'Mengirim...' : 'Kirim ulang link login'}
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLoginSubmit} className="space-y-3">
                  <input type="email" autoComplete="email" required placeholder="Email Admin" value={adminEmail} onChange={(e) => setAdminEmail(e.target.value)} className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#1797E6]" />
                  <button type="submit" disabled={isAuthLoading} className="w-full py-3 bg-[#1797E6] hover:bg-blue-600 disabled:opacity-50 text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-2">
                    {isAuthLoading ? 'Sending link...' : 'Kirim Link Login'}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ADMIN DASHBOARD DRAWER */}
      <AnimatePresence>
        {showAdminDashboard && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.25 }} className="fixed inset-0 z-50 bg-[#050816] overflow-y-auto pointer-events-auto">

            {/* Ambient Background Blur */}
            <div className="fixed inset-0 pointer-events-none z-0">
              <div className="absolute top-1/4 left-1/3 w-[500px] h-[500px] bg-[#1797E6]/10 rounded-full blur-[140px] animate-pulse" />
              <div className="absolute bottom-1/4 right-1/3 w-[400px] h-[400px] bg-[#3BA9F4]/10 rounded-full blur-[120px]" />
              <div className="absolute inset-0 bg-[radial-gradient(#ffffff08_1px,transparent_1px)] [background-size:24px_24px] opacity-60" />
            </div>

            <div className="relative z-10 max-w-[1500px] mx-auto p-8 space-y-8">

              {/* TOP HEADER BAR */}
              <header className="bg-[#111827]/60 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-6 shadow-[0_10px_40px_rgba(0,0,0,0.35)] flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-[#F8FAFC] tracking-tight">Management Panel</h1>
                  <p className="text-xs text-[#94A3B8] opacity-70 mt-0.5">Manage your portfolio content and internal assets</p>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <button className="p-3 bg-[#1E293B] hover:bg-white/10 rounded-full text-[#94A3B8] hover:text-white border border-white/[0.08] transition-all relative">
                    <Bell className="w-4 h-4" />
                    {messages.length > 0 && <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-[#1797E6] animate-ping" />}
                  </button>

                  <div className="flex items-center gap-2 px-3 py-1.5 bg-[#1E293B] border border-white/[0.08] rounded-full">
                    <div className="w-7 h-7 rounded-full bg-[#1797E6]/20 border border-[#1797E6]/40 flex items-center justify-center text-[#1797E6] overflow-hidden">
                      {profileImage ? <img src={profileImage} alt="Avatar" className="w-full h-full object-cover" /> : <User className="w-4 h-4" />}
                    </div>
                    <span className="text-xs font-medium text-[#F8FAFC] hidden md:inline">Ihsan Hilmi</span>
                  </div>

                  {isAdminLoggedIn && (
                    <button onClick={handleLogout} className="px-4 py-2.5 bg-gradient-to-r from-[#EF4444] to-red-600 hover:from-red-600 hover:to-red-700 rounded-full text-xs font-semibold text-white shadow-[0_0_15px_rgba(239,68,68,0.3)] hover:scale-[1.03] transition-all flex items-center gap-1.5">
                      <LogOut className="w-3.5 h-3.5" /> Logout
                    </button>
                  )}

                  <button onClick={() => setShowAdminDashboard(false)} className="p-2.5 bg-[#1E293B] hover:bg-white/10 rounded-full text-[#94A3B8] hover:text-white border border-white/[0.08] transition-all">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </header>

              {/* SEGMENTED TAB NAVIGATION (MEMASUKKAN MENU 3D ART SHOWCASE) */}
              <div className="bg-[#0B1220]/80 p-1.5 rounded-[16px] border border-white/[0.08] backdrop-blur-md max-w-fit flex flex-wrap gap-1">
                {[
                  { id: 'profile', label: 'Profile', icon: User },
                  { id: 'projects', label: 'Projects', icon: Briefcase },
                  { id: 'highlights', label: 'Highlights', icon: Terminal },
                  { id: 'experiences', label: 'Experiences', icon: Activity },
                  { id: 'technologies', label: 'Tech Stack', icon: Wrench },
                  { id: 'art', label: '3D Art', icon: Box },
                  { id: 'certificates', label: 'Certificates', icon: Award },
                  { id: 'messages', label: 'Messages', icon: MessageSquare, badge: messages.length }
                ].map((tab) => {
                  const Icon = tab.icon;
                  const isActive = adminTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setAdminTab(tab.id as any)}
                      className={`px-4 py-2 rounded-[12px] text-xs font-semibold flex items-center gap-2 transition-all ${isActive
                        ? 'bg-[#1797E6] text-white shadow-[0_0_15px_rgba(23,151,230,0.4)]'
                        : 'text-[#94A3B8] hover:text-white hover:bg-white/5'
                        }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{tab.label}</span>
                      {tab.badge !== undefined && tab.badge > 0 && (
                        <span className="px-1.5 py-0.5 rounded-full bg-cyan-400/20 text-cyan-300 text-[10px]">
                          {tab.badge}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>

              {/* DASHBOARD CONTENT BODY */}
              <motion.div key={adminTab} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25 }} className="space-y-6">

                {/* 1. PROFILE SECTION */}
                {adminTab === 'profile' && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                    <div className="lg:col-span-4 bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.35)] flex flex-col items-center text-center space-y-6">
                      <div className="relative group">
                        <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-[#1797E6] shadow-[0_0_25px_rgba(23,151,230,0.3)] bg-[#1E293B] relative flex items-center justify-center">
                          {profileImage ? (
                            <img src={profileImage} alt="Profile preview" className="w-full h-full object-cover" />
                          ) : (
                            <User className="w-12 h-12 text-[#94A3B8]" />
                          )}
                        </div>
                      </div>

                      <div className="space-y-2 w-full">
                        <label className="cursor-pointer block w-full py-3 bg-[#1E293B] hover:bg-white/10 text-white rounded-[14px] border border-white/[0.08] text-xs font-semibold transition-all hover:scale-[1.02]">
                          <Upload className="w-4 h-4 inline mr-2 text-[#1797E6]" /> Choose File
                          <input type="file" onChange={(e: any) => setNewProfileFile(e.target.files?.[0] ?? null)} className="hidden" />
                        </label>
                        {newProfileFile && (
                          <p className="text-[11px] text-[#3BA9F4] font-mono truncate">{newProfileFile.name}</p>
                        )}
                        <button
                          onClick={handleProfileUpload}
                          disabled={!newProfileFile || isSubmittingProfile}
                          className="w-full py-3 bg-gradient-to-r from-[#1797E6] to-[#3BA9F4] disabled:opacity-40 text-white rounded-[14px] text-xs font-bold shadow-[0_0_20px_rgba(23,151,230,0.3)] transition-all hover:scale-[1.02]"
                        >
                          {isSubmittingProfile ? 'Uploading...' : 'Save Avatar'}
                        </button>
                      </div>
                    </div>

                    <div className="lg:col-span-8 bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.35)] space-y-6">
                      <div className="border-b border-white/[0.08] pb-4">
                        <h3 className="text-lg font-bold text-white">Profile Details</h3>
                        <p className="text-xs text-[#94A3B8] opacity-70">General personal information and public attributes</p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8] opacity-70">Full Name</label>
                          <div className="h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 flex items-center text-xs text-white">Ihsan Hilmi Ubaidillah</div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8] opacity-70">Role</label>
                          <div className="h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 flex items-center text-xs text-[#3BA9F4] font-semibold">Unity Game Programmer</div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8] opacity-70">Location</label>
                          <div className="h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 flex items-center gap-2 text-xs text-white">
                            <MapPin className="w-3.5 h-3.5 text-[#1797E6]" /> Indonesia
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8] opacity-70">Email</label>
                          <div className="h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 flex items-center text-xs text-white">ihsan.hilmi@example.com</div>
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-[11px] font-semibold text-[#94A3B8] opacity-70">Biography</label>
                        <div className="bg-[#1E293B] border border-white/[0.08] rounded-[14px] p-4 text-xs text-[#94A3B8] leading-relaxed">
                          Passionate Unity programmer specializing in gameplay mechanics, game systems, custom C# architecture, and Blender 3D integration.
                        </div>
                      </div>

                      <div className="pt-2 border-t border-white/[0.08] space-y-3">
                        <div>
                          <h4 className="text-sm font-bold text-white">Portfolio Statistics</h4>
                          <p className="text-xs text-[#94A3B8] mt-1">Projects, games, highlights, and 3D showcase are counted automatically. Only Development Hours is manual.</p>
                        </div>
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            value={devHours}
                            onChange={(event) => setDevHours(event.target.value)}
                            placeholder="e.g. 1200+"
                            className="flex-1 h-[48px] bg-[#1E293B] border border-white/[0.08] rounded-[12px] px-4 text-sm text-white focus:outline-none focus:border-[#1797E6]"
                          />
                          <button
                            type="button"
                            onClick={handleSaveDevHours}
                            disabled={isSavingDevHours}
                            className="h-[48px] px-5 bg-[#1797E6] hover:bg-blue-600 disabled:opacity-50 text-white rounded-[12px] text-xs font-bold transition-all"
                          >
                            {isSavingDevHours ? 'Saving...' : 'Save Hours'}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. PROJECTS SECTION */}
                {adminTab === 'projects' && (
                  <div className="space-y-6">
                    <div className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.35)] space-y-6">
                      <div className="border-b border-white/[0.08] pb-4 flex justify-between items-center">
                        <div>
                          <h3 className="text-lg font-bold text-white">Manage Projects</h3>
                          <p className="text-xs text-[#94A3B8] opacity-70">Create, edit, and organize portfolio showcase items</p>
                        </div>
                      </div>
                      <ProjectForm
                        initialData={editingProject}
                        isEditing={Boolean(editingProjectId)}
                        onSaved={handleProjectSaved}
                        onCancel={handleProjectCancel}
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {projects.map((p) => (
                        <div key={p.id} className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-5 shadow-[0_10px_40px_rgba(0,0,0,0.35)] flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <img src={p.imageUrl || p.image_url} alt="" className="w-14 h-14 rounded-[14px] object-cover bg-[#1E293B] border border-white/[0.08]" />
                            <div className="min-w-0">
                              <h4 className="font-bold text-white text-sm truncate">{p.title}</h4>
                              <p className="text-xs text-[#1797E6] font-medium">{p.category}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              type="button"
                              onClick={() => handleEditProject(p)}
                              className="p-2.5 bg-gradient-to-r from-[#1797E6] to-sky-600 text-white rounded-[12px] hover:scale-[1.03] transition-all"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteProject(p.id)} className="p-2.5 bg-gradient-to-r from-[#EF4444] to-red-600 text-white rounded-[12px] hover:scale-[1.03] transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 3. HIGHLIGHTS SECTION */}
                {adminTab === 'highlights' && (
                  <div className="space-y-6">
                    <div className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.35)] space-y-6">
                      <div className="border-b border-white/[0.08] pb-4">
                        <h3 className="text-lg font-bold text-white">{editingHighlightId ? 'Edit Highlight' : 'Tambah Highlight Baru'}</h3>
                        <p className="text-xs text-[#94A3B8] opacity-70">Tambahkan potongan kode C# dan deskripsi sistem game</p>
                      </div>

                      <form onSubmit={handleSaveHighlight} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Judul Highlight</label>
                            <input
                              required
                              placeholder="Gameplay Programming"
                              value={highlightForm.title}
                              onChange={(e) => setHighlightForm({ ...highlightForm, title: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">URL Gambar / Screenshot</label>
                            <input
                              placeholder="https://..."
                              value={highlightForm.imageUrl}
                              onChange={(e) => setHighlightForm({ ...highlightForm, imageUrl: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Deskripsi</label>
                          <input
                            required
                            placeholder="Mekanik pergerakan presisi, combo system, dan pergerakan karakter dinamis."
                            value={highlightForm.description}
                            onChange={(e) => setHighlightForm({ ...highlightForm, description: e.target.value })}
                            className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Kode C# (Snippet)</label>
                          <textarea
                            rows={4}
                            required
                            placeholder={`void ApplyMovement(Vector2 input) {\n  Vector3 force = new Vector3(input.x, 0, input.y) * speed;\n  rb.AddForce(force, ForceMode.Acceleration);\n}`}
                            value={highlightForm.code}
                            onChange={(e) => setHighlightForm({ ...highlightForm, code: e.target.value })}
                            className="w-full bg-[#1E293B] border border-white/[0.08] rounded-[14px] p-4 text-xs font-mono text-cyan-300 focus:outline-none focus:border-[#1797E6]"
                          />
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button type="submit" className="px-6 h-[52px] bg-gradient-to-r from-[#1797E6] to-[#3BA9F4] text-white rounded-[14px] text-xs font-bold shadow-[0_0_20px_rgba(23,151,230,0.3)] hover:scale-[1.02] transition-all flex items-center gap-2">
                            <Plus className="w-4 h-4" /> {editingHighlightId ? 'Simpan Perubahan' : 'Tambah Highlight'}
                          </button>
                          {editingHighlightId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingHighlightId(null);
                                setHighlightForm({ title: '', description: '', code: '', imageUrl: '' });
                              }}
                              className="px-6 h-[52px] bg-[#1E293B] text-[#F8FAFC] rounded-[14px] text-xs font-semibold hover:bg-white/10 transition-all"
                            >
                              Batal
                            </button>
                          )}
                        </div>
                      </form>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {highlights.map((h) => (
                        <div key={h.id} className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-5 shadow-xl flex items-center justify-between gap-4">
                          <div className="min-w-0">
                            <h4 className="font-bold text-white text-sm truncate">{h.title}</h4>
                            <p className="text-xs text-[#94A3B8] truncate">{h.description}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => {
                                setEditingHighlightId(h.id);
                                setHighlightForm({
                                  title: h.title,
                                  description: h.description,
                                  code: h.code,
                                  imageUrl: h.image_url
                                });
                              }}
                              className="p-2.5 bg-[#1E293B] hover:bg-white/10 text-white rounded-[12px] border border-white/[0.08] transition-all"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteHighlight(h.id)} className="p-2.5 bg-gradient-to-r from-[#EF4444] to-red-600 text-white rounded-[12px] hover:scale-[1.03] transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 4. EXPERIENCES SECTION */}
                {adminTab === 'experiences' && (
                  <div className="space-y-6">
                    <div className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.35)] space-y-6">
                      <div className="border-b border-white/[0.08] pb-4">
                        <h3 className="text-lg font-bold text-white">{editingExperienceId ? 'Edit Experience' : 'Tambah Experience Journey Baru'}</h3>
                        <p className="text-xs text-[#94A3B8] opacity-70">Tambahkan atau perbarui riwayat pengalaman pengembangan Anda</p>
                      </div>

                      <form onSubmit={handleSaveExperience} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Kategori / Tipe</label>
                            <select
                              value={experienceForm.type}
                              onChange={(e) => setExperienceForm({ ...experienceForm, type: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            >
                              <option value="Personal Projects">Personal Projects</option>
                              <option value="School Projects">School Projects</option>
                              <option value="Learning Journey">Learning Journey</option>
                              <option value="Work Experience">Work Experience</option>
                            </select>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Posisi / Peran</label>
                            <input
                              required
                              placeholder="Lead Unity Game Developer"
                              value={experienceForm.position}
                              onChange={(e) => setExperienceForm({ ...experienceForm, position: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Organisasi / Perusahaan</label>
                            <input
                              required
                              placeholder="Independent Work"
                              value={experienceForm.org}
                              onChange={(e) => setExperienceForm({ ...experienceForm, org: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Tanggal Mulai</label>
                            <input
                              type="date"
                              required
                              value={experienceForm.startDate}
                              onChange={(e) => setExperienceForm({ ...experienceForm, startDate: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6] [color-scheme:dark]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Tanggal Selesai (Kosongkan jika aktif)</label>
                            <input
                              type="date"
                              value={experienceForm.endDate}
                              onChange={(e) => setExperienceForm({ ...experienceForm, endDate: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6] [color-scheme:dark]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Teknologi / Skill (Pisahkan koma)</label>
                            <input
                              placeholder="Unity, C#, Win32 API, HLSL"
                              value={experienceForm.techs}
                              onChange={(e) => setExperienceForm({ ...experienceForm, techs: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Deskripsi Pengalaman</label>
                          <textarea
                            rows={3}
                            required
                            placeholder="Deskripsikan peran, fokus pengerjaan, serta pencapaian Anda..."
                            value={experienceForm.desc}
                            onChange={(e) => setExperienceForm({ ...experienceForm, desc: e.target.value })}
                            className="w-full bg-[#1E293B] border border-white/[0.08] rounded-[14px] p-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                          />
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button type="submit" className="px-6 h-[52px] bg-gradient-to-r from-[#1797E6] to-[#3BA9F4] text-white rounded-[14px] text-xs font-bold shadow-[0_0_20px_rgba(23,151,230,0.3)] hover:scale-[1.02] transition-all flex items-center gap-2">
                            <Plus className="w-4 h-4" /> {editingExperienceId ? 'Simpan Perubahan' : 'Tambah Experience'}
                          </button>
                          {editingExperienceId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingExperienceId(null);
                                setExperienceForm({ type: 'Personal Projects', position: '', org: '', startDate: '', endDate: '', desc: '', techs: '' });
                              }}
                              className="px-6 h-[52px] bg-[#1E293B] text-white rounded-[14px] text-xs font-semibold hover:bg-white/10 transition-all"
                            >
                              Batal
                            </button>
                          )}
                        </div>
                      </form>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {experiences.map((exp) => (
                        <div key={exp.id} className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-5 shadow-xl flex items-center justify-between gap-4">
                          <div className="min-w-0 space-y-1">
                            <span className="text-[10px] font-mono text-[#1797E6] bg-[#1797E6]/10 px-2 py-0.5 rounded">{exp.type}</span>
                            <h4 className="font-bold text-white text-sm truncate">{exp.position}</h4>
                            <p className="text-xs text-[#94A3B8] truncate">{exp.org} • {exp.duration || (exp.startDate ? `${exp.startDate} - ${exp.endDate || 'Present'}` : '')}</p>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => {
                                setEditingExperienceId(exp.id);
                                setExperienceForm({
                                  type: exp.type || 'Personal Projects',
                                  position: exp.position || '',
                                  org: exp.org || '',
                                  startDate: exp.startDate || '',
                                  endDate: exp.endDate || '',
                                  desc: exp.desc || '',
                                  techs: exp.techs ? exp.techs.join(', ') : ''
                                });
                              }}
                              className="p-2.5 bg-[#1E293B] hover:bg-white/10 text-white rounded-[12px] border border-white/[0.08] transition-all"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteExperience(exp.id)} className="p-2.5 bg-gradient-to-r from-[#EF4444] to-red-600 text-white rounded-[12px] hover:scale-[1.03] transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 5. TECHNOLOGIES & TOOLS SECTION */}
                {adminTab === 'technologies' && (
                  <div className="space-y-6">
                    <div className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.35)] space-y-6">
                      <div className="border-b border-white/[0.08] pb-4">
                        <h3 className="text-lg font-bold text-white">
                          {editingTechId ? 'Edit Technology' : 'Tambah Technology & Tools Baru'}
                        </h3>
                        <p className="text-xs text-[#94A3B8] opacity-70">
                          Atur daftar skill, software, dan tools yang tampil pada halaman portfolio
                        </p>
                      </div>

                      <form onSubmit={handleSaveTechnology} className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Nama Teknologi / Tools</label>
                            <input
                              required
                              placeholder="Unity, C#, Blender..."
                              value={techForm.name || ''}
                              onChange={(e) => setTechForm({ ...techForm, name: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-[11px] font-semibold text-[#94A3B8]">Pengalaman (Durasi)</label>
                            <input
                              required
                              placeholder="2+ Tahun, 1.5 Tahun..."
                              value={techForm.exp || ''}
                              onChange={(e) => setTechForm({ ...techForm, exp: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            />
                          </div>
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Deskripsi Penggunaan</label>
                          <input
                            required
                            placeholder="Core Engine utama untuk gameplay 3D, fisika, dan UI System."
                            value={techForm.desc}
                            onChange={(e) => setTechForm({ ...techForm, desc: e.target.value })}
                            className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Proyek Terkait</label>
                          <input
                            placeholder="Nekoten, Transparent Overlay..."
                            value={techForm.projects}
                            onChange={(e) => setTechForm({ ...techForm, projects: e.target.value })}
                            className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                          />
                        </div>

                        {/* --- DUAL ICON SELECTION SYSTEM --- */}
                        <div className="space-y-2 pt-2">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Icon Teknologi</label>

                          <div className="flex gap-4 p-1.5 bg-[#1E293B]/60 border border-white/[0.08] rounded-[12px] w-fit">
                            <button
                              type="button"
                              onClick={() => setIconMode('preset')}
                              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-all ${iconMode === 'preset'
                                ? 'bg-[#1797E6] text-white shadow-md'
                                : 'text-[#94A3B8] hover:text-white'
                                }`}
                            >
                              Pilih Preset
                            </button>
                            <button
                              type="button"
                              onClick={() => setIconMode('upload')}
                              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-all ${iconMode === 'upload'
                                ? 'bg-[#1797E6] text-white shadow-md'
                                : 'text-[#94A3B8] hover:text-white'
                                }`}
                            >
                              Upload Custom
                            </button>
                          </div>

                          {iconMode === 'preset' && (
                            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 p-3 bg-[#1E293B]/40 border border-white/[0.08] rounded-[14px]">
                              {PRESET_ICONS.map((item: any) => {
                                const iconName = typeof item === 'string' ? item : item.name;
                                const IconComp = typeof item === 'object' && item.icon ? item.icon : null;
                                const isSelected = techForm.icon === iconName;

                                return (
                                  <button
                                    key={iconName}
                                    type="button"
                                    onClick={() => setTechForm({ ...techForm, icon: iconName })}
                                    className={`h-11 rounded-[10px] border flex flex-col items-center justify-center gap-1 transition-all ${isSelected
                                      ? 'bg-[#1797E6]/20 border-[#1797E6] text-[#1797E6] shadow-[0_0_12px_rgba(23,151,230,0.3)]'
                                      : 'bg-[#1E293B] border-white/[0.08] text-[#94A3B8] hover:border-white/20 hover:text-white'
                                      }`}
                                  >
                                    {IconComp ? <IconComp className="w-4 h-4" /> : <span className="text-[10px] font-mono">{iconName}</span>}
                                  </button>
                                );
                              })}
                            </div>
                          )}

                          {iconMode === 'upload' && (
                            <div className="space-y-2">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    setSelectedIconFile(e.target.files[0]);
                                  }
                                }}
                                className="w-full text-xs text-[#94A3B8] file:mr-4 file:py-2.5 file:px-4 file:rounded-[10px] file:border-0 file:text-xs file:font-semibold file:bg-[#1E293B] file:text-white hover:file:bg-white/10 cursor-pointer"
                              />
                              {selectedIconFile && (
                                <p className="text-[11px] text-cyan-400 font-mono">
                                  File terpilih: {selectedIconFile.name}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="submit"
                            disabled={uploading}
                            className="px-6 h-[52px] bg-gradient-to-r from-[#1797E6] to-[#3BA9F4] disabled:opacity-50 text-white rounded-[14px] text-xs font-bold shadow-[0_0_20px_rgba(23,151,230,0.3)] hover:scale-[1.02] transition-all flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" /> {editingTechId ? 'Simpan Perubahan' : 'Tambah Technology'}
                          </button>
                          {editingTechId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingTechId(null);
                                setTechForm({ name: '', exp: '', desc: '', projects: '', icon: '' });
                              }}
                              className="px-6 h-[52px] bg-[#1E293B] text-white rounded-[14px] text-xs font-semibold hover:bg-white/10 transition-all"
                            >
                              Batal
                            </button>
                          )}
                        </div>
                      </form>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {technologies.map((t) => (
                        <div key={t.id} className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-5 shadow-xl flex items-center justify-between gap-4">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="p-2.5 rounded-xl bg-[#1797E6]/10 border border-[#1797E6]/30 text-[#1797E6]">
                              {renderTechIcon(t.icon)}
                            </div>
                            <div className="min-w-0">
                              <h4 className="font-bold text-white text-sm truncate">{t.name}</h4>
                              <p className="text-xs text-[#94A3B8] truncate">{t.desc}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => {
                                setEditingTechId(t.id);
                                setTechForm({
                                  name: t.name,
                                  exp: t.exp,
                                  desc: t.desc,
                                  projects: t.projects,
                                  icon: t.icon || '',
                                });
                              }}
                              className="p-2.5 bg-[#1E293B] hover:bg-white/10 text-white rounded-[12px] border border-white/[0.08] transition-all"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteTechnology(t.id)} className="p-2.5 bg-gradient-to-r from-[#EF4444] to-red-600 text-white rounded-[12px] hover:scale-[1.03] transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 6. 3D ART SHOWCASE SECTION (DRAWER SELECTION) */}
                {adminTab === 'art' && (
                  <div className="space-y-6">
                    <div className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-8 shadow-[0_10px_40px_rgba(0,0,0,0.35)] space-y-6">
                      <div className="border-b border-white/[0.08] pb-4">
                        <h3 className="text-lg font-bold text-white">
                          {editingArtId ? 'Edit 3D Art' : 'Tambah Karya 3D Art Baru'}
                        </h3>
                        <p className="text-xs text-[#94A3B8] opacity-70">
                          Kelola karya seni 3D, Blender render, dan visual showcase portfolio Anda
                        </p>
                      </div>

                      <form onSubmit={handleSaveArt} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Judul Karya 3D</label>
                          <input
                            required
                            placeholder="Stylized Prop Design, Low-Poly Asset..."
                            value={artForm.title}
                            onChange={(e) => setArtForm({ ...artForm, title: e.target.value })}
                            className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Deskripsi Karya</label>
                          <textarea
                            rows={3}
                            required
                            placeholder="Penjelasan teknik, software (Blender), pencahayaan, atau pengerjaan..."
                            value={artForm.description}
                            onChange={(e) => setArtForm({ ...artForm, description: e.target.value })}
                            className="w-full bg-[#1E293B] border border-white/[0.08] rounded-[14px] p-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                          />
                        </div>

                        {/* MODE PILIH GAMBAR (URL / FILE UPLOAD) */}
                        <div className="space-y-2 pt-2">
                          <label className="text-[11px] font-semibold text-[#94A3B8]">Gambar Aset 3D</label>

                          <div className="flex gap-4 p-1.5 bg-[#1E293B]/60 border border-white/[0.08] rounded-[12px] w-fit">
                            <button
                              type="button"
                              onClick={() => setArtImageMode('url')}
                              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-all ${artImageMode === 'url'
                                ? 'bg-[#1797E6] text-white shadow-md'
                                : 'text-[#94A3B8] hover:text-white'
                                }`}
                            >
                              Gunakan URL Gambar
                            </button>
                            <button
                              type="button"
                              onClick={() => setArtImageMode('upload')}
                              className={`px-3 py-1.5 rounded-[8px] text-xs font-medium transition-all ${artImageMode === 'upload'
                                ? 'bg-[#1797E6] text-white shadow-md'
                                : 'text-[#94A3B8] hover:text-white'
                                }`}
                            >
                              Upload File
                            </button>
                          </div>

                          {artImageMode === 'url' ? (
                            <input
                              required={!editingArtId && artImageMode === 'url'}
                              placeholder="https://images.unsplash.com/photo-..."
                              value={artForm.img}
                              onChange={(e) => setArtForm({ ...artForm, img: e.target.value })}
                              className="w-full h-[52px] bg-[#1E293B] border border-white/[0.08] rounded-[14px] px-4 text-xs text-white focus:outline-none focus:border-[#1797E6]"
                            />
                          ) : (
                            <div className="space-y-2">
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                  if (e.target.files?.[0]) {
                                    setSelectedArtFile(e.target.files[0]);
                                  }
                                }}
                                className="w-full text-xs text-[#94A3B8] file:mr-4 file:py-2.5 file:px-4 file:rounded-[10px] file:border-0 file:text-xs file:font-semibold file:bg-[#1E293B] file:text-white hover:file:bg-white/10 cursor-pointer"
                              />
                              {selectedArtFile && (
                                <p className="text-[11px] text-cyan-400 font-mono">
                                  File terpilih: {selectedArtFile.name}
                                </p>
                              )}
                            </div>
                          )}
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="submit"
                            disabled={uploading}
                            className="px-6 h-[52px] bg-gradient-to-r from-[#1797E6] to-[#3BA9F4] disabled:opacity-50 text-white rounded-[14px] text-xs font-bold shadow-[0_0_20px_rgba(23,151,230,0.3)] hover:scale-[1.02] transition-all flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" /> {editingArtId ? 'Simpan Perubahan' : 'Tambah Karya 3D'}
                          </button>
                          {editingArtId && (
                            <button
                              type="button"
                              onClick={() => {
                                setEditingArtId(null);
                                setArtForm({ title: '', description: '', img: '' });
                                setSelectedArtFile(null);
                              }}
                              className="px-6 h-[52px] bg-[#1E293B] text-white rounded-[14px] text-xs font-semibold hover:bg-white/10 transition-all"
                            >
                              Batal
                            </button>
                          )}
                        </div>
                      </form>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {artGallery.map((art) => (
                        <div key={art.id} className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-5 shadow-xl flex items-center justify-between gap-4">
                          <div className="flex items-center gap-4 min-w-0">
                            <img src={art.img} alt={art.title} className="w-14 h-14 rounded-[14px] object-cover bg-[#1E293B] border border-white/[0.08]" />
                            <div className="min-w-0">
                              <h4 className="font-bold text-white text-sm truncate">{art.title}</h4>
                              <p className="text-xs text-[#94A3B8] truncate">{art.description}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <button
                              onClick={() => {
                                setEditingArtId(art.id);
                                setArtForm({
                                  title: art.title,
                                  description: art.description,
                                  img: art.img,
                                });
                              }}
                              className="p-2.5 bg-[#1E293B] hover:bg-white/10 text-white rounded-[12px] border border-white/[0.08] transition-all"
                            >
                              <Edit3 className="w-4 h-4" />
                            </button>
                            <button onClick={() => handleDeleteArt(art.id)} className="p-2.5 bg-gradient-to-r from-[#EF4444] to-red-600 text-white rounded-[12px] hover:scale-[1.03] transition-all">
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* 7. CERTIFICATES SECTION */}
                {adminTab === 'certificates' && <AdminCertificateEditor />}

                {/* 8. MESSAGES SECTION */}
                {adminTab === 'messages' && (
                  <div className="space-y-4">
                    {messages.length > 0 ? (
                      messages.map((m) => (
                        <div key={m.id} className="bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[20px] p-6 shadow-xl space-y-3">
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-bold text-white text-base">{m.name}</h4>
                              <p className="text-xs text-[#1797E6] font-mono">{m.email}</p>
                            </div>
                            <span className="text-[10px] text-[#94A3B8] font-mono bg-white/5 px-2.5 py-1 rounded-full border border-white/10">
                              {m.created_at ? new Date(m.created_at).toLocaleDateString() : 'Baru'}
                            </span>
                          </div>
                          <p className="text-xs text-[#F8FAFC] leading-relaxed bg-[#1E293B]/50 p-4 rounded-[14px] border border-white/[0.05]">
                            {m.message}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="bg-[#111827]/80 border border-white/[0.08] rounded-[20px] p-12 text-center text-[#94A3B8]">
                        Belum ada pesan dari pengunjung.
                      </div>
                    )}
                  </div>
                )}

              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      </div>
    </MouseProvider>
  );
}
