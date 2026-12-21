'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase'; // sesuaikan path client supabase kamu

export default function AdminProfileManager() {
  const [avatarUrl, setAvatarUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  // 1. Fetch foto profil saat ini dari Supabase
  useEffect(() => {
    async function fetchProfile() {
      const { data, error } = await supabase
        .from('profile')
        .select('avatar_url')
        .eq('id', 1)
        .single();

      if (data?.avatar_url) {
        setAvatarUrl(data.avatar_url);
      }
    }
    fetchProfile();
  }, []);

  // 2. Handler jika user upload file gambar lokal
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    try {
      setUploading(true);
      setMessage('');

      if (!e.target.files || e.target.files.length === 0) return;
      const file = e.target.files[0];
      const fileExt = file.name.split('.').pop();
      const filePath = `profile-hero-${Date.now()}.${fileExt}`;

      // Upload ke bucket 'portfolio' di Supabase Storage
      const { error: uploadError } = await supabase.storage
        .from('portfolio')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      // Ambil Public URL gambar
      const { data } = supabase.storage.from('portfolio').getPublicUrl(filePath);
      setAvatarUrl(data.publicUrl);
      setMessage('Gambar berhasil di-upload! Klik simpan.');
    } catch (err: any) {
      setMessage('Gagal upload gambar: ' + (err.message || 'Pastikan bucket "portfolio" dibuat secara Public di Supabase Storage.'));
    } finally {
      setUploading(false);
    }
  };

  // 3. Simpan URL ke tabel 'profile'
  const handleSaveProfile = async () => {
    setLoading(true);
    setMessage('');

    const { error } = await supabase.from('profile').upsert({
      id: 1,
      avatar_url: avatarUrl,
      updated_at: new Date().toISOString(),
    });

    setLoading(false);
    if (error) {
      setMessage('Gagal menyimpan ke database: ' + error.message);
    } else {
      setMessage('Foto profil berhasil diperbarui di Hero Section!');
    }
  };

  return (
    <div className="bg-[#0A0E1A]/80 border border-white/10 rounded-3xl p-6 max-w-xl space-y-6 backdrop-blur-xl">
      <h3 className="text-xl font-bold text-white">Kelola Foto Hero / Profil</h3>

      {/* Preview Box */}
      <div className="flex items-center gap-6">
        <div className="w-28 h-28 rounded-2xl overflow-hidden bg-slate-900 border border-white/20 flex items-center justify-center shrink-0">
          {avatarUrl ? (
            <img src={avatarUrl} alt="Preview" className="w-full h-full object-cover" />
          ) : (
            <span className="text-xs text-slate-500">Belum Ada Foto</span>
          )}
        </div>

        <div className="space-y-3 flex-1">
          {/* Input File Upload */}
          <div>
            <label className="block text-xs text-slate-400 mb-1 font-medium">Upload File Foto Baru</label>
            <input
              type="file"
              accept="image/*"
              onChange={handleFileUpload}
              disabled={uploading}
              className="text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-[#1797E6]/20 file:text-[#1797E6] hover:file:bg-[#1797E6]/30 cursor-pointer"
            />
          </div>

          {/* Input Direct URL */}
          <div>
            <label className="block text-xs text-slate-400 mb-1 font-medium">Atau Tempel URL Gambar</label>
            <input
              type="text"
              value={avatarUrl}
              onChange={(e) => setAvatarUrl(e.target.value)}
              placeholder="https://..."
              className="w-full bg-slate-900 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#1797E6]"
            />
          </div>
        </div>
      </div>

      <button
        onClick={handleSaveProfile}
        disabled={loading || uploading}
        className="w-full py-3 bg-[#1797E6] hover:bg-blue-600 text-white rounded-xl text-xs font-semibold transition-all shadow-lg shadow-[#1797E6]/20 disabled:opacity-50"
      >
        {loading ? 'Menyimpan...' : 'Simpan Perubahan'}
      </button>

      {message && (
        <p className={`text-xs ${message.includes('Gagal') ? 'text-red-400' : 'text-emerald-400'}`}>
          {message}
        </p>
      )}
    </div>
  );
}