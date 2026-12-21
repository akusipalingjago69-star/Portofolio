-- Run this once in the Supabase SQL Editor to enable editable Development Hours.
ALTER TABLE public.profile
ADD COLUMN IF NOT EXISTS dev_hours text NOT NULL DEFAULT '1200+';
