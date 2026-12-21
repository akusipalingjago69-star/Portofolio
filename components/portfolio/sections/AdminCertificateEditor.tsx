'use client';

import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Award, Trash2, Upload, X, ShieldCheck, CheckCircle2, Image as ImageIcon, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import type { Certificate } from '../../../types/portfolio';

export function AdminCertificateEditor() {
  const [certificates, setCertificates] = useState<Certificate[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploadingImage, setUploadingImage] = useState<boolean>(false);
  const [uploadingLogo, setUploadingLogo] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [tagInput, setTagInput] = useState<string>('');
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    title: '',
    issuer: '',
    category: 'Certification',
    issue_date: '',
    expiry_date: '',
    credential_id: '',
    credential_url: '',
    description: '',
    certificate_image: '',
    issuer_logo: '',
    skills: [] as string[],
    featured: false,
    display_order: 0,
  });

  const fetchCerts = async () => {
    const { data } = await supabase
      .from('certificates')
      .select('*')
      .order('display_order', { ascending: true })
      .order('created_at', { ascending: false });
    if (data) setCertificates(data as Certificate[]);
  };

  useEffect(() => {
    fetchCerts();
  }, []);

  const showToast = (message: string, type: 'success' | 'error') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleAddTag = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!form.skills.includes(tagInput.trim())) {
        setForm({ ...form, skills: [...form.skills, tagInput.trim()] });
      }
      setTagInput('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setForm({ ...form, skills: form.skills.filter((s) => s !== tagToRemove) });
  };

  const handleFileUpload = async (file: File, targetField: 'certificate_image' | 'issuer_logo') => {
    const setUploading = targetField === 'certificate_image' ? setUploadingImage : setUploadingLogo;
    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `cert-${Date.now()}-${Math.random().toString(36).substring(7)}.${fileExt}`;
      const filePath = `certificates/${fileName}`;

      const { error } = await supabase.storage
        .from('portfolio-images')
        .upload(filePath, file, { upsert: true });
      if (error) throw error;

      const { data } = supabase.storage.from('portfolio-images').getPublicUrl(filePath);
      setForm((prev) => ({ ...prev, [targetField]: data.publicUrl }));
      showToast('Image uploaded successfully', 'success');
    } catch (err: any) {
      showToast(err.message || 'Image upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetField: 'certificate_image' | 'issuer_logo') => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0], targetField);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    const payload = { ...form };

    try {
      if (editingId) {
        const { error } = await supabase.from('certificates').update(payload).eq('id', editingId);
        if (error) throw error;
        showToast('Certificate updated successfully', 'success');
      } else {
        const { error } = await supabase.from('certificates').insert([payload]);
        if (error) throw error;
        showToast('Certificate added successfully', 'success');
      }
      resetForm();
      fetchCerts();
    } catch (err: any) {
      showToast(err.message || 'Failed to save certificate', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this certificate? This action cannot be undone.')) {
      try {
        const { error } = await supabase.from('certificates').delete().eq('id', id);
        if (error) throw error;
        fetchCerts();
        if (editingId === id) resetForm();
        showToast('Certificate deleted successfully', 'success');
      } catch (err: any) {
        showToast(err.message || 'Failed to delete certificate', 'error');
      }
    }
  };

  const handleEdit = (cert: Certificate) => {
    setEditingId(cert.id);
    setForm({
      title: cert.title || '',
      issuer: cert.issuer || '',
      category: cert.category || 'Certification',
      issue_date: cert.issue_date || cert.date || '',
      expiry_date: cert.expiry_date || '',
      credential_id: cert.credential_id || '',
      credential_url: cert.credential_url || '',
      description: cert.description || '',
      certificate_image: cert.certificate_image || '',
      issuer_logo: cert.issuer_logo || '',
      skills: cert.skills || [],
      featured: cert.featured || false,
      display_order: cert.display_order || 0,
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const resetForm = () => {
    setEditingId(null);
    setTagInput('');
    setForm({
      title: '',
      issuer: '',
      category: 'Certification',
      issue_date: '',
      expiry_date: '',
      credential_id: '',
      credential_url: '',
      description: '',
      certificate_image: '',
      issuer_logo: '',
      skills: [],
      featured: false,
      display_order: certificates.length > 0 ? (certificates[0].display_order || 0) + 1 : 0,
    });
  };

  return (
    <div className="relative">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-6 right-6 z-50 flex items-center gap-2 px-4 py-3 rounded-xl shadow-2xl border ${
              toast.type === 'success' 
                ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-400' 
                : 'bg-red-500/10 border-red-500/20 text-red-400'
            } backdrop-blur-md`}
          >
            {toast.type === 'success' ? <CheckCircle2 className="w-5 h-5" /> : <X className="w-5 h-5" />}
            <span className="text-sm font-semibold">{toast.message}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Form Editor */}
        <div className="lg:col-span-7 bg-[#111827]/80 backdrop-blur-xl border border-white/[0.08] rounded-[24px] p-6 sm:p-8 space-y-8 shadow-xl">
          <div className="flex justify-between items-center border-b border-white/10 pb-6">
            <div className="space-y-1">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <Award className="w-6 h-6 text-[#1797E6]" />
                {editingId ? 'Edit Certificate' : 'New Certificate'}
              </h3>
              <p className="text-xs text-slate-400">Manage your premium certificate showcase credentials.</p>
            </div>
            {editingId && (
              <button 
                onClick={resetForm} 
                className="px-4 py-2 text-xs font-semibold text-slate-300 bg-white/5 hover:bg-white/10 rounded-lg border border-white/10 transition-all"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSave} className="space-y-8">
            {/* General Info */}
            <div className="space-y-4">
              <h4 className="text-xs font-bold text-[#1797E6] uppercase tracking-wider">General Information</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Certificate Name</label>
                  <input
                    required
                    placeholder="e.g. Unity Certified User"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm text-white focus:border-[#1797E6] focus:ring-1 focus:ring-[#1797E6] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Issuer</label>
                  <input
                    required
                    placeholder="e.g. Unity Technologies"
                    value={form.issuer}
                    onChange={(e) => setForm({ ...form, issuer: e.target.value })}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm text-white focus:border-[#1797E6] focus:ring-1 focus:ring-[#1797E6] outline-none transition-all"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Category</label>
                  <input
                    value={form.category}
                    placeholder="Certification"
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm text-white focus:border-[#1797E6] focus:ring-1 focus:ring-[#1797E6] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Issue Date</label>
                  <input
                    type="date"
                    required
                    value={form.issue_date}
                    onChange={(e) => setForm({ ...form, issue_date: e.target.value })}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm text-white focus:border-[#1797E6] focus:ring-1 focus:ring-[#1797E6] outline-none transition-all [color-scheme:dark]"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Expiry Date (Optional)</label>
                  <input
                    type="date"
                    value={form.expiry_date}
                    onChange={(e) => setForm({ ...form, expiry_date: e.target.value })}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm text-white focus:border-[#1797E6] focus:ring-1 focus:ring-[#1797E6] outline-none transition-all [color-scheme:dark]"
                  />
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <h4 className="text-xs font-bold text-[#1797E6] uppercase tracking-wider">Images & Branding</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                {/* Certificate Image Dropzone */}
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Certificate Image (High Res)</label>
                  <div 
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, 'certificate_image')}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative w-full h-32 rounded-xl border-2 border-dashed ${
                      form.certificate_image ? 'border-[#1797E6]/50 bg-[#1797E6]/5' : 'border-white/20 bg-black/20 hover:border-white/40 hover:bg-black/40'
                    } flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group`}
                  >
                    {uploadingImage ? (
                      <Loader2 className="w-6 h-6 text-[#1797E6] animate-spin" />
                    ) : form.certificate_image ? (
                      <>
                        <img src={form.certificate_image} alt="Certificate" className="absolute inset-0 w-full h-full object-cover opacity-60 group-hover:opacity-30 transition-opacity" />
                        <div className="relative z-10 bg-black/60 px-3 py-1.5 rounded-lg flex items-center gap-2 backdrop-blur-md">
                          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          <span className="text-xs font-medium text-white">Image Uploaded</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <ImageIcon className="w-8 h-8 text-slate-500 mb-2 group-hover:text-[#1797E6] transition-colors" />
                        <p className="text-xs text-slate-400"><span className="text-[#1797E6] font-semibold">Click to upload</span> or drag and drop</p>
                      </>
                    )}
                    <input type="file" ref={fileInputRef} className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'certificate_image')} />
                  </div>
                </div>

                {/* Issuer Logo Dropzone */}
                <div className="space-y-2">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Issuer Logo (Transparent PNG)</label>
                  <div 
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, 'issuer_logo')}
                    onClick={() => logoInputRef.current?.click()}
                    className={`relative w-full h-32 rounded-xl border-2 border-dashed ${
                      form.issuer_logo ? 'border-[#1797E6]/50 bg-[#1797E6]/5' : 'border-white/20 bg-black/20 hover:border-white/40 hover:bg-black/40'
                    } flex flex-col items-center justify-center cursor-pointer transition-all overflow-hidden group`}
                  >
                    {uploadingLogo ? (
                      <Loader2 className="w-6 h-6 text-[#1797E6] animate-spin" />
                    ) : form.issuer_logo ? (
                      <>
                        <img src={form.issuer_logo} alt="Logo" className="absolute inset-0 w-full h-full object-contain p-4 opacity-80 group-hover:opacity-40 transition-opacity" />
                        <div className="relative z-10 bg-black/60 px-3 py-1.5 rounded-lg flex items-center gap-2 backdrop-blur-md opacity-0 group-hover:opacity-100 transition-opacity">
                          <Upload className="w-4 h-4 text-white" />
                          <span className="text-xs font-medium text-white">Replace Logo</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-slate-500 mb-2 group-hover:text-[#1797E6] transition-colors" />
                        <p className="text-xs text-slate-400">Upload square or horizontal logo</p>
                      </>
                    )}
                    <input type="file" ref={logoInputRef} className="hidden" accept="image/*" onChange={(e) => e.target.files?.[0] && handleFileUpload(e.target.files[0], 'issuer_logo')} />
                  </div>
                </div>
              </div>
            </div>

            {/* Verification & Details */}
            <div className="space-y-4 pt-4 border-t border-white/5">
              <h4 className="text-xs font-bold text-[#1797E6] uppercase tracking-wider">Verification & Details</h4>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Credential ID</label>
                  <input
                    value={form.credential_id}
                    placeholder="e.g. UC-12345678"
                    onChange={(e) => setForm({ ...form, credential_id: e.target.value })}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm text-white font-mono focus:border-[#1797E6] outline-none transition-all"
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-semibold text-slate-400 uppercase">Verification URL</label>
                  <input
                    value={form.credential_url}
                    placeholder="https://..."
                    onChange={(e) => setForm({ ...form, credential_url: e.target.value })}
                    className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm text-white focus:border-[#1797E6] outline-none transition-all"
                  />
                </div>
              </div>

              {/* Skill Tag Input */}
              <div className="space-y-2">
                <label className="text-[11px] font-semibold text-slate-400 uppercase">Acquired Skills (Press Enter to add)</label>
                <input
                  value={tagInput}
                  onKeyDown={handleAddTag}
                  onChange={(e) => setTagInput(e.target.value)}
                  placeholder="e.g. Unity, C#, 3D Math..."
                  className="w-full h-12 bg-black/20 border border-white/10 rounded-xl px-4 text-sm text-white focus:border-[#1797E6] outline-none transition-all"
                />
                
                <AnimatePresence>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {form.skills.map((skill) => (
                      <motion.span
                        key={skill}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="px-3 py-1.5 rounded-lg bg-[#1797E6]/10 border border-[#1797E6]/30 text-cyan-300 text-xs font-medium flex items-center gap-1.5 group"
                      >
                        {skill}
                        <X 
                          className="w-3.5 h-3.5 cursor-pointer opacity-50 group-hover:opacity-100 group-hover:text-white transition-all" 
                          onClick={() => handleRemoveTag(skill)} 
                        />
                      </motion.span>
                    ))}
                  </div>
                </AnimatePresence>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-semibold text-slate-400 uppercase">Rich Description</label>
                <textarea
                  rows={4}
                  placeholder="Describe what you learned or built to earn this certification..."
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-black/20 border border-white/10 rounded-xl p-4 text-sm text-white focus:border-[#1797E6] outline-none transition-all resize-none"
                />
              </div>
            </div>

            {/* Settings & Submission */}
            <div className="pt-6 border-t border-white/5 flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-6">
                <label className="flex items-center gap-3 cursor-pointer group">
                  <div className={`w-10 h-6 rounded-full p-1 transition-colors ${form.featured ? 'bg-[#1797E6]' : 'bg-white/10'}`}>
                    <motion.div 
                      layout
                      className="w-4 h-4 bg-white rounded-full shadow-sm"
                      animate={{ x: form.featured ? 16 : 0 }}
                    />
                  </div>
                  <input
                    type="checkbox"
                    checked={form.featured}
                    onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                    className="hidden"
                  />
                  <div className="space-y-0.5">
                    <span className="text-sm font-semibold text-white">Featured Status</span>
                    <p className="text-[10px] text-slate-400">Pin to the front of carousel</p>
                  </div>
                </label>

                <div className="flex items-center gap-3">
                  <div className="space-y-0.5">
                    <span className="text-sm font-semibold text-white block">Display Order</span>
                    <p className="text-[10px] text-slate-400">Lower appears first</p>
                  </div>
                  <input
                    type="number"
                    value={form.display_order}
                    onChange={(e) => setForm({ ...form, display_order: parseInt(e.target.value) || 0 })}
                    className="w-16 h-10 bg-black/20 border border-white/10 rounded-xl text-center text-sm text-white focus:border-[#1797E6] outline-none"
                  />
                </div>
              </div>

              <div className="flex-1 flex justify-end">
                <button
                  type="submit"
                  disabled={saving || uploadingImage || uploadingLogo}
                  className="px-8 py-3.5 bg-gradient-to-r from-[#1797E6] to-cyan-400 hover:from-cyan-400 hover:to-[#1797E6] text-white rounded-xl text-sm font-bold shadow-lg shadow-[#1797E6]/25 transition-all disabled:opacity-50 flex items-center gap-2"
                >
                  {saving ? <Loader2 className="w-5 h-5 animate-spin" /> : <Award className="w-5 h-5" />}
                  {editingId ? 'Update Certificate' : 'Save Certificate'}
                </button>
              </div>
            </div>
          </form>
        </div>

        {/* Right Panel: Preview & List */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-2">
              <Award className="w-4 h-4 text-[#1797E6]" /> Live Card Preview
            </h4>
            
            {/* Premium Card Preview */}
            <div className="relative w-full aspect-[4/3] rounded-[24px] overflow-hidden border border-white/15 bg-[#0A0E1A]/90 backdrop-blur-xl shadow-[0_20px_50px_rgba(0,0,0,0.5)] group">
              <div className="relative w-full h-full p-4 flex flex-col justify-between overflow-hidden">
                {form.certificate_image ? (
                  <img
                    src={form.certificate_image}
                    alt={form.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 opacity-80"
                  />
                ) : (
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-black flex items-center justify-center opacity-80">
                    <ImageIcon className="w-12 h-12 text-white/5" />
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#05070C] via-[#05070C]/40 to-transparent" />
                <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-[1px]" />
                
                <div className="relative z-10 flex justify-between items-start">
                  <div className="p-2 rounded-xl bg-black/60 backdrop-blur-md border border-white/10 flex items-center gap-2">
                    {form.issuer_logo ? (
                      <img src={form.issuer_logo} alt={form.issuer} className="w-5 h-5 object-contain" />
                    ) : (
                      <Award className="w-5 h-5 text-[#1797E6]" />
                    )}
                    <span className="text-[10px] font-bold text-white uppercase tracking-wider">
                      {form.issuer || 'ISSUER NAME'}
                    </span>
                  </div>

                  <div className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 text-[10px] font-semibold flex items-center gap-1 backdrop-blur-md">
                    <ShieldCheck className="w-3 h-3" />
                    <span>Verified</span>
                  </div>
                </div>

                <div className="relative z-10 space-y-1">
                  <h3 className="text-base sm:text-lg font-bold text-white line-clamp-2 leading-snug drop-shadow-md">
                    {form.title || 'Certificate Title Preview'}
                  </h3>
                  <p className="text-[11px] text-cyan-400 font-mono">
                    {form.issue_date
                      ? new Date(form.issue_date).toLocaleDateString(undefined, { year: 'numeric', month: 'short' })
                      : 'MMM YYYY'}
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-white/10">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider flex justify-between items-center">
              <span>Existing Certificates ({certificates.length})</span>
            </h4>
            
            <div className="space-y-2 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
              <AnimatePresence>
                {certificates.map((c) => (
                  <motion.div
                    key={c.id}
                    layout
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    onClick={() => handleEdit(c)}
                    className={`p-3.5 rounded-xl bg-white/5 border ${editingId === c.id ? 'border-[#1797E6] bg-[#1797E6]/10' : 'border-white/10 hover:border-white/30'} flex items-center gap-3 cursor-pointer transition-all group`}
                  >
                    <div className="w-12 h-12 rounded-lg bg-black/40 overflow-hidden shrink-0 border border-white/5">
                      {c.certificate_image ? (
                        <img src={c.certificate_image} alt="" className="w-full h-full object-cover" />
                      ) : (
                        <Award className="w-5 h-5 text-slate-600 m-3" />
                      )}
                    </div>
                    
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-bold text-white truncate">{c.title}</p>
                      <p className="text-[11px] text-slate-400 truncate">{c.issuer} • {c.issue_date ? new Date(c.issue_date).getFullYear() : ''}</p>
                    </div>
                    
                    <button
                      onClick={(e) => { e.stopPropagation(); handleDelete(c.id); }}
                      className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
              
              {certificates.length === 0 && (
                <div className="p-8 text-center border-2 border-dashed border-white/10 rounded-xl bg-white/5">
                  <Award className="w-8 h-8 text-slate-500 mx-auto mb-2" />
                  <p className="text-xs text-slate-400">No certificates found.<br/>Create one using the form.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
