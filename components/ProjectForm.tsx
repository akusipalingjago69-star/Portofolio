'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { Project } from '@/types/portfolio';

interface ProjectFormProps {
  initialData?: Partial<Project> | null;
  isEditing?: boolean;
  onSaved?: (project: Project) => void;
  onCancel?: () => void;
}

export function ProjectForm({ initialData, isEditing = false, onSaved, onCancel }: ProjectFormProps) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Games');
  const [platform, setPlatform] = useState('Web');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [description, setDescription] = useState('');
  const [technologies, setTechnologies] = useState('');
  const [projectUrl, setProjectUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [imageInputType, setImageInputType] = useState<'url' | 'file'>('url');
  const [imageUrl, setImageUrl] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    const period = initialData?.period || '';
    const separatorIndex = period.indexOf(' - ');
    const parsedStartDate = separatorIndex >= 0 ? period.slice(0, separatorIndex) : period;
    const parsedEndDate = separatorIndex >= 0 ? period.slice(separatorIndex + 3) : '';

    setTitle(initialData?.title || '');
    setCategory(initialData?.category || 'Games');
    setPlatform(initialData?.platform || 'Web');
    setStartDate(parsedStartDate);
    setEndDate(parsedEndDate);
    setDescription(initialData?.description || '');
    setTechnologies((initialData?.technologies || []).join(', '));
    setProjectUrl(initialData?.projectUrl || initialData?.project_url || '');
    setGithubUrl(initialData?.githubUrl || initialData?.github_url || '');
    setImageUrl(initialData?.imageUrl || initialData?.image_url || '');
    setImageInputType('url');
    setImageFile(null);
  }, [initialData]);

  const uploadImageToStorage = async (file: File): Promise<string | null> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
    const filePath = `project-images/${fileName}`;

    // Pastikan bucket 'portfolio-images' sudah ada & PUBLIC di Supabase Console
    const { error: uploadError } = await supabase.storage
      .from('portfolio-images')
      .upload(filePath, file);

    if (uploadError) {
      console.error('Error uploading file:', uploadError);
      return null;
    }

    const { data } = supabase.storage.from('portfolio-images').getPublicUrl(filePath);
    return data.publicUrl;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUploading(true);

    try {
      let finalImageUrl = imageUrl;

      if (imageInputType === 'file' && imageFile) {
        const uploadedUrl = await uploadImageToStorage(imageFile);
        if (!uploadedUrl) {
          alert('Gagal mengunggah gambar ke storage.');
          setIsUploading(false);
          return;
        }
        finalImageUrl = uploadedUrl;
      }

      const techArray = technologies
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      const periodString = startDate && endDate 
        ? `${startDate} - ${endDate}`
        : startDate || endDate || '';

      const payload: any = {
        title,
        category,
        platform,
        period: periodString,
        image_url: finalImageUrl,
        description,
        technologies: techArray,
        project_url: projectUrl || null,
        github_url: githubUrl || null,
      };

      let response;

      if (isEditing && initialData?.id) {
        response = await supabase
          .from('projects')
          .update(payload)
          .eq('id', initialData.id)
          .select();
      } else {
        response = await supabase
          .from('projects')
          .insert([payload])
          .select();
      }

      if (response.error) {
        console.error('🔴 Error saving project:', response.error);
        alert(`Gagal menyimpan: ${response.error.message}`);
        return;
      }

      const savedProject = response.data?.[0] as Project | undefined;
      if (savedProject) {
        onSaved?.(savedProject);
      }

      if (!isEditing) {
        setTitle('');
        setCategory('Games');
        setPlatform('Web');
        setStartDate('');
        setEndDate('');
        setDescription('');
        setTechnologies('');
        setProjectUrl('');
        setGithubUrl('');
        setImageInputType('url');
        setImageUrl('');
        setImageFile(null);
      }
    } catch (err) {
      console.error('Unexpected error:', err);
      alert('Terjadi kesalahan saat menyimpan project.');
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {/* Title & Category */}
      <div className="flex gap-4 flex-col sm:flex-row">
        <input
          type="text"
          placeholder="Title"
          value={title || ''}
          onChange={(e) => setTitle(e.target.value)}
          required
          className="w-full p-2 rounded bg-slate-800 text-white"
        />
        <select
          value={category || 'Games'}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full p-2 rounded bg-slate-800 text-white"
        >
          <option value="Games">Games</option>
          <option value="3D Art">3D Art</option>
          <option value="Web Development">Web Development</option>
          <option value="Experiments">Experiments</option>
        </select>
      </div>

      {/* Platform */}
      <div className="flex gap-4 flex-col sm:flex-row">
        <select
          value={platform || 'Web'}
          onChange={(e) => setPlatform(e.target.value)}
          className="w-full p-2 rounded bg-slate-800 text-white"
        >
          <option value="Web">Web</option>
          <option value="Mobile">Mobile</option>
          <option value="Desktop">Desktop</option>
          <option value="Console">Console</option>
          <option value="Other">Other</option>
        </select>
      </div>

      {/* Dates */}
      <div className="flex gap-4 flex-col sm:flex-row">
        <div className="w-full">
          <label className="text-xs text-gray-400 block mb-1">Start Date</label>
          <input
            type="date"
            value={startDate || ''}
            onChange={(e) => setStartDate(e.target.value)}
            className="w-full p-2 rounded bg-slate-800 text-white"
          />
        </div>
        <div className="w-full">
          <label className="text-xs text-gray-400 block mb-1">End Date</label>
          <input
            type="date"
            value={endDate || ''}
            onChange={(e) => setEndDate(e.target.value)}
            className="w-full p-2 rounded bg-slate-800 text-white"
          />
        </div>
      </div>

      {/* Image Input Selection */}
      <div className="space-y-2">
        <label className="text-xs text-gray-400 block">Image Source</label>
        <div className="flex gap-4 mb-2 flex-wrap">
          <button
            type="button"
            onClick={() => setImageInputType('url')}
            className={`px-3 py-1 text-sm rounded ${
              imageInputType === 'url' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-300'
            }`}
          >
            URL Link
          </button>
          <button
            type="button"
            onClick={() => setImageInputType('file')}
            className={`px-3 py-1 text-sm rounded ${
              imageInputType === 'file' ? 'bg-blue-600 text-white' : 'bg-slate-700 text-gray-300'
            }`}
          >
            Upload From Storage
          </button>
        </div>

        {imageInputType === 'url' ? (
          <input
            type="url"
            placeholder="Direct Image URL (e.g. https://.../image.png)"
            value={imageUrl || ''}
            onChange={(e) => setImageUrl(e.target.value)}
            className="w-full p-2 rounded bg-slate-800 text-white"
          />
        ) : (
          <input
            type="file"
            accept="image/*"
            /* ⚠️ PERHATIKAN: TIDAK BISA DIPASANG VALUE DI SINI */
            onChange={(e) => setImageFile(e.target.files?.[0] || null)}
            className="w-full p-2 rounded bg-slate-800 text-white text-sm"
          />
        )}
      </div>

      {/* Technologies */}
      <input
        type="text"
        placeholder="Technologies (dipisah koma: Unity, C#, Shader)"
        value={technologies || ''}
        onChange={(e) => setTechnologies(e.target.value)}
        className="w-full p-2 rounded bg-slate-800 text-white"
      />

      {/* Description */}
      <textarea
        placeholder="Description"
        value={description || ''}
        onChange={(e) => setDescription(e.target.value)}
        className="w-full p-2 rounded bg-slate-800 text-white"
      />

      {/* Project & GitHub URLs */}
      <div className="grid gap-4 sm:grid-cols-2">
        <input
          type="url"
          placeholder="Project URL"
          value={projectUrl || ''}
          onChange={(e) => setProjectUrl(e.target.value)}
          className="w-full p-2 rounded bg-slate-800 text-white"
        />
        <input
          type="url"
          placeholder="GitHub URL"
          value={githubUrl || ''}
          onChange={(e) => setGithubUrl(e.target.value)}
          className="w-full p-2 rounded bg-slate-800 text-white"
        />
      </div>

      <div className="flex gap-3 flex-wrap">
        <button
          type="submit"
          disabled={isUploading}
          className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white font-bold rounded"
        >
          {isUploading ? 'Uploading...' : isEditing ? 'Save Changes' : 'Add Project'}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded"
          >
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}