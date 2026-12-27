ALTER TABLE public.contact_submissions
  ADD COLUMN IF NOT EXISTS admin_notes TEXT,
  ADD COLUMN IF NOT EXISTS call_outcome TEXT;
